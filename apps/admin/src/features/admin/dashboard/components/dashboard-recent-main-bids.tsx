"use client";

import * as React from "react";
import Link from "next/link";
import { IconArrowRight, IconLoader2, IconTicket } from "@tabler/icons-react";
import type { MarketBetWithDetails } from "@repo/markets/types";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { DeleteBetModal } from "@/features/admin/bids/components/delete-bet-modal";
import { EditBetModal } from "@/features/admin/bids/components/edit-bet-modal";
import { DashboardRecentBidItem } from "./dashboard-recent-bid-item";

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
            <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-xs text-muted-foreground">
              <IconLoader2 className="size-5 animate-spin text-primary" />
              <span>Loading main market bids...</span>
            </div>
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

      <EditBetModal
        bet={editingBet}
        isOpen={Boolean(editingBet)}
        onClose={() => setEditingBet(null)}
        onUpdated={() => {
          setEditingBet(null);
          onBetMutated();
        }}
      />

      <DeleteBetModal
        bet={deletingBet}
        isOpen={Boolean(deletingBet)}
        onClose={() => setDeletingBet(null)}
        onDeleted={() => {
          setDeletingBet(null);
          onBetMutated();
        }}
      />
    </>
  );
}
