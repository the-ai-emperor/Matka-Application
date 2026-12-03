"use client";

import * as React from "react";
import { IconLoader2, IconSearch } from "@tabler/icons-react";
import type {
  PreviewEvaluatedBet,
  PreviewResultFilter,
  PreviewResultStats,
} from "@repo/markets/types";
import { Input } from "@repo/ui/components/ui/input";
import { DeclareResultFilterGroup } from "./declare-result-filter-group";
import { DeclareResultQuickStats } from "./declare-result-quick-stats";
import { DeclareResultTable } from "./declare-result-table";

export interface DeclareResultPreviewSectionProps {
  canPreview: boolean;
  previewError: string | null;
  isPreviewLoading: boolean;
  isPreviewFetching: boolean;
  stats: PreviewResultStats | null;
  activeTab: PreviewResultFilter;
  onTabChange: (tab: PreviewResultFilter) => void;
  counts: { all: number; win: number; lost: number; unknown: number };
  search: string;
  onSearchChange: (search: string) => void;
  previewBets: PreviewEvaluatedBet[];
  totalFiltered: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onEditBet: (bet: PreviewEvaluatedBet) => void;
  onDeleteBet?: (bet: PreviewEvaluatedBet) => void;
}

export function DeclareResultPreviewSection({
  canPreview,
  previewError,
  isPreviewLoading,
  isPreviewFetching,
  stats,
  activeTab,
  onTabChange,
  counts,
  search,
  onSearchChange,
  previewBets,
  totalFiltered,
  page,
  limit,
  onPageChange,
  onLimitChange,
  onEditBet,
  onDeleteBet,
}: DeclareResultPreviewSectionProps) {
  if (!canPreview) return null;

  if (previewError) {
    return (
      <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-3 text-xs font-medium text-destructive">
        <span className="font-bold">Preview Error:</span> {previewError}
      </div>
    );
  }

  if (isPreviewLoading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl border border-border/70 bg-card p-6 text-xs text-muted-foreground">
        <IconLoader2 className="size-4 animate-spin text-primary" />
        <span>Loading preview...</span>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-2.5 pt-1">
      <div className="relative">
        {isPreviewFetching && (
          <div className="absolute top-1 right-1 z-10 inline-flex items-center gap-1 rounded-full border border-primary/30 bg-background/90 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            <IconLoader2 className="size-3 animate-spin text-primary" />
          </div>
        )}
        <DeclareResultQuickStats stats={stats} />
      </div>

      <div className="flex flex-col justify-between gap-2.5 pt-1 sm:flex-row sm:items-center">
        <DeclareResultFilterGroup
          activeTab={activeTab}
          onTabChange={onTabChange}
          counts={counts}
        />

        <div className="relative w-full sm:w-64">
          <IconSearch className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-8 border-primary/40 pr-2.5 pl-8 text-xs"
          />
        </div>
      </div>

      <div className="relative">
        {isPreviewFetching && (
          <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 rounded-xl bg-background/70 text-xs text-muted-foreground backdrop-blur-xs">
            <IconLoader2 className="size-4 animate-spin text-primary" />
            <span>Updating calculations...</span>
          </div>
        )}
        <DeclareResultTable
          items={previewBets}
          totalItems={totalFiltered}
          page={page}
          limit={limit}
          onPageChange={onPageChange}
          onLimitChange={onLimitChange}
          onEdit={onEditBet}
          onDelete={onDeleteBet}
        />
      </div>
    </div>
  );
}

