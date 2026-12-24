import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { logger } from "@repo/core/logger";
import { db } from "@repo/database/server";
import { marketBetsTable } from "@repo/database/schema/markets/market_bets/market_bets.table";
import { marketsTable } from "@repo/database/schema/markets/markets/markets.table";
import { appSettingsTable } from "@repo/database/schema/settings/app_settings/app_settings.table";
import type { DeclareResultType, MarketResult } from "@repo/markets/types";
import {
  isFcmConfigured,
  manageFcmTopicSubscription,
  sendFcmToTopic,
  type FcmNotificationPayload,
} from "./fcm";

export const MARKET_RESULTS_TOPIC = "market_results";

async function getGlobalNotificationFlags(): Promise<{
  marketResults: boolean;
  betWins: boolean;
  custom: boolean;
}> {
  const rows = await db
    .select({
      slug: appSettingsTable.setting_slug,
      value: appSettingsTable.value,
    })
    .from(appSettingsTable)
    .where(
      and(
        isNull(appSettingsTable.auth_id),
        inArray(appSettingsTable.setting_slug, [
          "notify_send_market_results",
          "notify_send_bet_wins",
          "notify_send_custom",
        ]),
      ),
    );

  const map = new Map(rows.map((r) => [r.slug, r.value]));
  const isOn = (slug: string) => {
    const raw = map.get(slug);
    return raw === undefined ? true : raw === "true" || raw === "1";
  };

  return {
    marketResults: isOn("notify_send_market_results"),
    betWins: isOn("notify_send_bet_wins"),
    custom: isOn("notify_send_custom"),
  };
}

export async function syncWebTopicSubscriptions(input: {
  token: string;
  authId: string | null;
  marketResult: boolean;
  betWin: boolean;
}): Promise<{ marketResultsSubscribed: boolean; userTopicSubscribed: boolean }> {
  if (!isFcmConfigured()) {
    return { marketResultsSubscribed: false, userTopicSubscribed: false };
  }

  const tasks: [Promise<boolean>, Promise<boolean>] = [
    manageFcmTopicSubscription(
      input.token,
      MARKET_RESULTS_TOPIC,
      input.marketResult ? "subscribe" : "unsubscribe",
    ),
    input.authId
      ? manageFcmTopicSubscription(
          input.token,
          `user_${input.authId}`,
          input.betWin ? "subscribe" : "unsubscribe",
        )
      : Promise.resolve(false),
  ];

  const [marketResultsSubscribed, userTopicSubscribed] =
    await Promise.all(tasks);
  return { marketResultsSubscribed, userTopicSubscribed };
}

export async function unsubscribeWebUserTopic(
  token: string,
  authId: string,
): Promise<{ unsubscribed: boolean }> {
  if (!isFcmConfigured()) return { unsubscribed: false };
  const ok = await manageFcmTopicSubscription(
    token,
    `user_${authId}`,
    "unsubscribe",
  );
  return { unsubscribed: ok };
}

export function formatResultNotificationText(
  result: MarketResult,
  declareType: DeclareResultType,
): string {
  const op = result.openPanna || "***";
  if (declareType === "half") {
    const od = result.openDigit || "*";
    return `${op}-${od}*-***`;
  }
  const cp = result.closePanna || "***";
  const jodi =
    result.jodi || `${result.openDigit || "*"}${result.closeDigit || "*"}`;
  return `${op}-${jodi}-${cp}`;
}

export async function dispatchResultDeclaredNotifications(input: {
  result: MarketResult;
  declareType: DeclareResultType;
}): Promise<{
  skipped?: boolean;
  resultTopicSent: boolean;
  winnersNotified: number;
}> {
  const flags = await getGlobalNotificationFlags();
  if (!flags.marketResults && !flags.betWins) {
    return { skipped: true, resultTopicSent: false, winnersNotified: 0 };
  }

  if (!isFcmConfigured()) {
    logger.warn("notifications.fcm_not_configured", {
      event: "result_declared",
    });
    return { skipped: true, resultTopicSent: false, winnersNotified: 0 };
  }

  const { result, declareType } = input;
  const [marketRow] = await db
    .select({ name: marketsTable.name })
    .from(marketsTable)
    .where(eq(marketsTable.id, result.marketId))
    .limit(1);
  const marketName = marketRow?.name || "Market";
  const sessionLabel = declareType === "half" ? "Open" : "Full";
  const resultText = formatResultNotificationText(result, declareType);

  const topicRes = flags.marketResults
    ? await sendFcmToTopic(
        MARKET_RESULTS_TOPIC,
        {
          title: `${marketName} ${sessionLabel} Result`,
          body: resultText,
        },
        {
          type: "result",
          marketId: result.marketId,
          marketName,
          session: declareType,
          result: resultText,
          link: "/",
        },
      )
    : { ok: false };

  let winnersNotified = 0;
  if (flags.betWins) try {
    const isHalf = declareType === "half";
    const winnerRows = await db
      .select({
        authId: marketBetsTable.auth_id,
        totalWin: sql<string>`COALESCE(SUM(${marketBetsTable.win_amount}), 0)`,
      })
      .from(marketBetsTable)
      .where(
        and(
          eq(marketBetsTable.market_id, result.marketId),
          eq(marketBetsTable.bet_date, result.resultDate),
          eq(marketBetsTable.win_status, "win"),
          isHalf
            ? sql`${marketBetsTable.session} = 'open' AND ${marketBetsTable.game_type} <> 'half_sangam'`
            : sql`(${marketBetsTable.session} = 'close' OR ${marketBetsTable.game_type} IN ('jodi', 'half_sangam', 'full_sangam'))`,
        ),
      )
      .groupBy(marketBetsTable.auth_id);

    const winners = winnerRows
      .map((r) => ({ authId: r.authId, totalWin: Number(r.totalWin) || 0 }))
      .filter((w) => w.totalWin > 0);

    if (winners.length > 0) {
      const winnerIds = winners.map((w) => w.authId);
      const optedOutRows = await db
        .select({ authId: appSettingsTable.auth_id })
        .from(appSettingsTable)
        .where(
          and(
            eq(appSettingsTable.setting_slug, "notify_bet_win"),
            eq(appSettingsTable.value, "false"),
            inArray(appSettingsTable.auth_id, winnerIds),
          ),
        );

      const optedOutIds = new Set(
        optedOutRows.map((r) => r.authId).filter(Boolean) as string[],
      );
      const eligibleWinners = winners.filter((w) => !optedOutIds.has(w.authId));
      winnersNotified = eligibleWinners.length;

      await Promise.allSettled(
        eligibleWinners.map(({ authId, totalWin }) => {
          const winRupees = Math.round(totalWin).toLocaleString("en-IN");
          const winNotification: FcmNotificationPayload = {
            title: `You Won ₹${winRupees}!`,
            body: `Congratulations! You won on ${marketName} ${sessionLabel} result.`,
          };
          return sendFcmToTopic(`user_${authId}`, winNotification, {
            type: "win",
            marketId: result.marketId,
            marketName,
            amount: String(totalWin),
            link: "/winning-history",
          });
        }),
      );
    }
  } catch (err) {
    logger.error("notifications.winners_error", {
      marketId: result.marketId,
      message: err instanceof Error ? err.message : String(err),
    });
  }

  return { resultTopicSent: topicRes.ok, winnersNotified };
}

export async function dispatchCustomBroadcastNotification(input: {
  title: string;
  body: string;
  link?: string;
}): Promise<{
  skipped?: boolean;
  reason?: string;
  topicSent: boolean;
  messageId?: string;
}> {
  const flags = await getGlobalNotificationFlags();
  if (!flags.custom) {
    return {
      skipped: true,
      reason: "Custom notifications are disabled in settings.",
      topicSent: false,
    };
  }

  if (!isFcmConfigured()) {
    return {
      skipped: true,
      reason: "Firebase server credentials are not configured.",
      topicSent: false,
    };
  }

  const res = await sendFcmToTopic(
    MARKET_RESULTS_TOPIC,
    { title: input.title, body: input.body },
    {
      type: "custom",
      link: input.link?.trim() || "/",
    },
  );

  return {
    topicSent: res.ok,
    messageId: res.messageId,
    reason: res.error,
  };
}
