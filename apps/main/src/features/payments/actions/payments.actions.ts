"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { envs } from "@repo/config";
import {
  checkPaymentStatusSchema,
  createDepositOrderSchema,
  transactionIdSchema,
} from "@repo/transactions/schemas";
import * as transactionsService from "@repo/transactions/server";
import { authedAction } from "@/lib/safe-action.server";

async function resolveOriginFromHeaders(): Promise<string> {
  const headerStore = await headers();
  const host =
    headerStore.get("x-forwarded-host") || headerStore.get("host") || "";
  const proto = headerStore.get("x-forwarded-proto") || "https";
  if (host) {
    return `${proto}://${host}`;
  }
  return envs.SITE_URL.trim() || envs.NEXT_PUBLIC_MAIN_SITE_URL;
}

export const getPaymentSessionAction = authedAction
  .metadata({ name: "user.payments.get_session" })
  .inputSchema(transactionIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    return transactionsService.getUserDepositTransactionById(
      ctx.user,
      parsedInput.id,
    );
  });

export const createDepositOrderAction = authedAction
  .metadata({ name: "user.payments.create_order" })
  .inputSchema(createDepositOrderSchema)
  .action(async ({ ctx, parsedInput }) => {
    const appOrigin = await resolveOriginFromHeaders();
    const order = await transactionsService.createOrResumeDepositOrder(
      ctx.user,
      {
        ...parsedInput,
        appOrigin,
      },
    );
    revalidatePath("/funds");
    return order;
  });

export const checkPaymentStatusAction = authedAction
  .metadata({ name: "user.payments.check_status" })
  .inputSchema(checkPaymentStatusSchema)
  .action(async ({ ctx, parsedInput }) => {
    const result = await transactionsService.checkUserPaymentStatus(
      ctx.user,
      parsedInput,
    );
    if (result.isCompleted) {
      revalidatePath("/funds");
    }
    return result;
  });
