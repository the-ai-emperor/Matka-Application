"use client";

import Link from "next/link";
import { IconExternalLink, IconTrophy } from "@tabler/icons-react";
import type { TopBonusStatItem } from "@repo/bonuses/types";
import { BonusKindBadge } from "@repo/bonuses/components/bonus-kind-badge";

const IN_NUM_FMT = new Intl.NumberFormat("en-IN");

export function AdminBonusesTopTable({ items }: { items: TopBonusStatItem[] }) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-muted-foreground uppercase">
          <IconTrophy className="size-3.5 text-amber-500" />
          <span>Top 10 Bonuses By Amount Provided</span>
        </h2>
        <span className="font-mono text-[11px] text-muted-foreground">
          Ranked by total rewards distributed
        </span>
      </div>

      <div className="w-full overflow-hidden rounded-xl border border-border/80 bg-card shadow-xs">
        <div className="w-full overflow-x-auto">
          <table className="w-full caption-bottom border-collapse text-xs">
            <thead className="border-b border-border/70 bg-muted/40 font-semibold text-muted-foreground">
              <tr>
                <th className="w-10 px-3 py-2.5 text-center">#</th>
                <th className="px-3 py-2.5 text-left">Campaign Name</th>
                <th className="px-3 py-2.5 text-left">Type</th>
                <th className="px-3 py-2.5 text-left">Reward</th>
                <th className="px-3 py-2.5 text-left">Total Provided</th>
                <th className="px-3 py-2.5 text-left">Claimed Users</th>
                <th className="px-3 py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="h-32 p-6 text-center text-muted-foreground"
                  >
                    No bonus rewards distributed yet.
                  </td>
                </tr>
              ) : (
                items.map((item, idx) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-muted/30"
                  >
                    <td className="px-3 py-2.5 text-center font-mono font-bold text-muted-foreground">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2.5">
                      <Link
                        href={`/bonuses/detail?id=${encodeURIComponent(item.id)}`}
                        className="inline-flex items-center gap-1.5 font-semibold text-foreground transition-colors hover:text-primary"
                      >
                        <span>{item.name}</span>
                        <IconExternalLink className="size-3 opacity-60" />
                      </Link>
                    </td>
                    <td className="px-3 py-2.5">
                      <BonusKindBadge
                        kind={item.kind}
                        showDot={false}
                      />
                    </td>
                    <td className="px-3 py-2.5 font-mono font-semibold text-foreground">
                      ₹{IN_NUM_FMT.format(item.bonusAmountRupees)}
                    </td>
                    <td className="px-3 py-2.5 font-mono font-bold whitespace-nowrap text-emerald-500">
                      ₹{IN_NUM_FMT.format(item.totalDistributedRupees)}
                    </td>
                    <td className="px-3 py-2.5 font-mono whitespace-nowrap text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        {item.distinctUsersCount}
                      </span>{" "}
                      <span>
                        {item.distinctUsersCount === 1 ? "user" : "users"}
                      </span>{" "}
                      <span className="text-[11px] text-muted-foreground/80">
                        ({item.claimsCount} claims)
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-[10px] font-semibold ${
                          item.isActive
                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                            : "border-border bg-muted text-muted-foreground"
                        }`}
                      >
                        {item.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
