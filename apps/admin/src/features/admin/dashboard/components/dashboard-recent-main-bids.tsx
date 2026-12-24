"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { IconArrowRight, IconTicket } from "@tabler/icons-react";
import type { MarketBetWithDetails } from "@repo/markets/types";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { DashboardRecentBidItem } from "./dashboard-recent-bid-item";

const EditBetModal = dynamic(
  () =>
    import("@/features/admin/bids/components/edit-bet-modal").then(
      (mod) => mod.EditBetModal,
    ),
  { ssr: false },
);

const DeleteBetModal = dynamic(
  () =>
    import("@/features/admin/bids/components/delete-bet-modal").then(
      (mod) => mod.DeleteBetModal,
    ),
  { ssr: false },
);

export interface DashboardRecentMainBidsProps {
  bets: MarketBetWithDetails[];
  isLoading?: boolean;
  onBetMutated: () => void;
}

export function DashboardRecentMainBids({
  bets,
  isLoading = false,
  onBetMutated,
}: DashboardRecentMainBidsProps) {
  const [editingBet, setEditingBet] =
    React.useState<MarketBetWithDetails | null>(null);
  const [deletingBet, setDeletingBet] =
    React.useState<MarketBetWithDetails | null>(null);

  return (
    <>
      <Card className="flex h-[480px] flex-col border-border/70 shadow-2xs">
        <CardHeader className="flex shrink-0 flex-row items-center justify-between border-b border-border/60 px-3.5 py-2.5">
          <CardTitle className="flex items-center gap-1.5 font-heading text-xs font-bold text-foreground sm:text-sm">
            <div className="rounded-md border border-sky-500/20 bg-sky-500/10 p-1 text-sky-600 dark:text-sky-400">
              <IconTicket className="size-3.5" />
            </div>
            <span>Main Market Bids</span>
            <span className="text-[11px] font-normal text-muted-foreground">
              ({bets.length})
            </span>
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/bids" />}
            className="h-6 gap-1 px-2 text-xs font-semibold text-primary hover:text-primary"
          >
            <span>All Bids</span>
            <IconArrowRight className="size-3" />
          </Button>
        </CardHeader>
        <CardContent className="min-h-0 flex-1 divide-y divide-border/60 overflow-y-auto p-0">
          {isLoading ? (
            <>
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-2 px-3 py-2.5"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-32 rounded" />
                    <Skeleton className="h-3 w-48 rounded" />
                  </div>
                  <Skeleton className="h-5 w-14 shrink-0 rounded" />
                </div>
              ))}
            </>
          ) : bets.length === 0 ? (
            <div className="flex h-full items-center justify-center p-8 text-center text-xs text-muted-foreground">
              No main market bids recorded for this period.
            </div>
          ) : (
            bets.map((b) => (
              <DashboardRecentBidItem
                key={b.id}
                bet={b}
                onEdit={setEditingBet}
                onDelete={setDeletingBet}
              />
            ))
          )}
        </CardContent>
      </Card>

      {editingBet ? (
        <EditBetModal
          bet={editingBet}
          isOpen
          onClose={() => setEditingBet(null)}
          onUpdated={() => {
            setEditingBet(null);
            onBetMutated();
          }}
        />
      ) : null}

      {deletingBet ? (
        <DeleteBetModal
          bet={deletingBet}
          isOpen
          onClose={() => setDeletingBet(null)}
          onDeleted={() => {
            setDeletingBet(null);
            onBetMutated();
          }}
        />
      ) : null}
    </>
  );
}
