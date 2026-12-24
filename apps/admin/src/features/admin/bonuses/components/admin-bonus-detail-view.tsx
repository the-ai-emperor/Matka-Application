"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconArrowLeft,
  IconEdit,
  IconGift,
  IconRefresh,
  IconTrash,
} from "@tabler/icons-react";
import { useApiAction as useAction } from "@/lib/api-client";
import type { BonusClaimItem, BonusItem } from "@repo/bonuses/types";
import type { Market } from "@repo/markets/types";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";
import {
  deleteBonusAction,
  getAdminBonusByIdAction,
  listBonusClaimsAction,
  updateBonusAction,
} from "../actions/admin-bonuses.actions";
import { AdminBonusClaimsTable } from "./admin-bonus-claims-table";
import { AdminBonusDetailConfig } from "./admin-bonus-detail-config";
import { BonusDeleteModal } from "./bonus-delete-modal";
import { BonusFormModal, type BonusModalSavePayload } from "./bonus-form-modal";

export interface AdminBonusDetailViewProps {
  bonusId: string;
  initialBonus: BonusItem | null;
  initialClaims: BonusClaimItem[];
  markets: Market[];
}

export function AdminBonusDetailView({
  bonusId,
  initialBonus,
  initialClaims,
  markets,
}: AdminBonusDetailViewProps) {
  const router = useRouter();
  const [bonus, setBonus] = React.useState<BonusItem | null>(initialBonus);
  const [claims, setClaims] = React.useState<BonusClaimItem[]>(initialClaims);
  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);

  const { executeAsync: fetchBonus, isExecuting: isLoadingBonus } = useAction(
    getAdminBonusByIdAction,
  );
  const { executeAsync: fetchClaims, isExecuting: isLoadingClaims } = useAction(
    listBonusClaimsAction,
  );
  const { executeAsync: execUpdate, isExecuting: isUpdating } =
    useAction(updateBonusAction);
  const { executeAsync: execDelete, isExecuting: isDeleting } =
    useAction(deleteBonusAction);

  const isRefreshing = isLoadingBonus || isLoadingClaims;

  const refresh = React.useCallback(async () => {
    const [bRes, cRes] = await Promise.all([
      fetchBonus({ id: bonusId }),
      fetchClaims({ bonusId, limit: 100 }),
    ]);
    if (bRes?.data !== undefined) {
      setBonus(bRes.data);
    }
    if (cRes?.data) {
      setClaims(cRes.data);
    }
  }, [fetchBonus, fetchClaims, bonusId]);

  const handleSave = async (payload: BonusModalSavePayload) => {
    const res = await execUpdate({ id: bonusId, ...payload });
    if (res?.data) {
      setBonus(res.data);
    }
  };

  if (!bonus) {
    return (
      <div className="space-y-4">
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href="/bonuses" />}
          className="h-8 gap-1.5 text-xs"
        >
          <IconArrowLeft className="size-3.5" />
          <span>Back</span>
        </Button>

        <div className="space-y-3 rounded-xl border border-dashed border-border/70 bg-card p-12 text-center">
          <IconGift className="mx-auto size-8 text-muted-foreground" />
          <p className="text-sm font-semibold text-foreground">
            Bonus Campaign Not Found
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/bonuses" />}
            className="h-8 shrink-0 gap-1.5 border border-border text-xs"
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back</span>
          </Button>
          <h1 className="truncate font-heading text-base font-bold tracking-tight text-foreground sm:text-lg">
            {bonus.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsEditOpen(true)}
            className="h-8 cursor-pointer gap-1.5 border border-border px-2.5 text-xs font-semibold"
          >
            <IconEdit className="size-3.5 text-primary" />
            <span>Edit</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refresh()}
            disabled={isRefreshing}
            className="h-8 cursor-pointer gap-1.5 border border-border/70 px-2.5 text-xs font-semibold shadow-2xs"
          >
            <IconRefresh
              className={cn(
                "size-3.5",
                isRefreshing && "animate-spin text-primary",
              )}
            />
            <span className="hidden sm:inline">
              {isRefreshing ? "Refreshing..." : "Refresh"}
            </span>
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setIsDeleteOpen(true)}
            className="h-8 cursor-pointer gap-1.5 px-2.5 text-xs font-semibold"
          >
            <IconTrash className="size-3.5" />
            <span className="hidden sm:inline">Delete</span>
          </Button>
        </div>
      </div>

      <AdminBonusDetailConfig
        bonus={bonus}
        claims={claims}
      />

      <div className="pt-1">
        <AdminBonusClaimsTable
          items={claims}
          isLoading={isLoadingClaims}
        />
      </div>

      <BonusFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        bonus={bonus}
        markets={markets}
        onSave={handleSave}
        isPending={isUpdating}
      />

      <BonusDeleteModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        bonus={bonus}
        onConfirm={async (id) => {
          await execDelete({ id });
          router.replace("/bonuses");
        }}
        isPending={isDeleting}
      />
    </div>
  );
}
