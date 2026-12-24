"use client";

import * as React from "react";
import { useApiAction as useAction } from "@/lib/api-client";
import { IconRefresh, IconUserPlus } from "@tabler/icons-react";
import type { AdminUsersListResult } from "@repo/auth/types";
import { DataTablePagination } from "@repo/ui/components/data-table";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";
import { listUsersAction } from "../actions/admin-users.actions";
import { CreateUserModal } from "./create-user-modal";
import { UsersFilterBar, type UsersFilterState } from "./users-filter-bar";
import { UsersKpiCards } from "./users-kpi-cards";
import { UsersTable } from "./users-table";

export function UsersListView() {
  const [filters, setFilters] = React.useState<UsersFilterState>({
    search: "",
    userType: "all",
    status: "all",
    sortBy: "created_at",
    sortDirection: "desc",
    page: 1,
    limit: 25,
  });

  const [isAddUserOpen, setIsAddUserOpen] = React.useState(false);
  const [listData, setListData] = React.useState<AdminUsersListResult | null>(
    null,
  );
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const { executeAsync, isExecuting } = useAction(listUsersAction);

  const loadUsers = React.useCallback(
    async (activeFilters: UsersFilterState) => {
      setErrorMsg(null);
      const res = await executeAsync({
        search: activeFilters.search || undefined,
        userType: activeFilters.userType,
        status: activeFilters.status,
        sortBy: activeFilters.sortBy,
        sortDirection: activeFilters.sortDirection,
        page: activeFilters.page,
        limit: activeFilters.limit,
      });

      if (res?.serverError?.message) {
        setErrorMsg(res.serverError.message);
        return;
      }

      if (res?.data) {
        setListData(res.data);
      }
    },
    [executeAsync],
  );

  React.useEffect(() => {
    void loadUsers(filters);
  }, [filters, loadUsers]);

  const handleFilterChange = React.useCallback(
    (updates: Partial<UsersFilterState>) => {
      setFilters((prev) => ({ ...prev, ...updates }));
    },
    [],
  );

  const handleSortChange = React.useCallback(
    (sortBy: string, sortDirection: "asc" | "desc") => {
      handleFilterChange({
        sortBy: sortBy as UsersFilterState["sortBy"],
        sortDirection,
        page: 1,
      });
    },
    [handleFilterChange],
  );

  const handleRefresh = React.useCallback(() => {
    void loadUsers(filters);
  }, [filters, loadUsers]);

  const users = React.useMemo(() => listData?.users ?? [], [listData?.users]);
  const total = listData?.total ?? 0;
  const stats = listData?.stats;

  const topPagination = React.useMemo(
    () => (
      <DataTablePagination
        position="top"
        currentPage={filters.page}
        totalItems={total}
        itemsPerPage={filters.limit}
        onPageChange={(page) => handleFilterChange({ page })}
        onItemsPerPageChange={(limit) => handleFilterChange({ limit, page: 1 })}
        showPageSizeSelector
        itemLabel="users"
      />
    ),
    [filters.page, filters.limit, total, handleFilterChange],
  );

  const isInitialLoading = isExecuting && listData === null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end gap-2">
        <Button
          size="sm"
          onClick={() => setIsAddUserOpen(true)}
          className="h-8 gap-1.5 text-xs font-semibold shadow-xs"
        >
          <IconUserPlus className="size-3.5" />
          <span>Add User</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isExecuting}
          className="h-8 gap-1.5 border-border/70 px-2.5 text-xs font-semibold shadow-2xs"
          title="Refresh users"
        >
          <IconRefresh
            className={cn(
              "size-3.5",
              isExecuting && "animate-spin text-primary",
            )}
          />
          <span className="hidden sm:inline">
            {isExecuting ? "Refreshing..." : "Refresh"}
          </span>
        </Button>
      </div>

      <UsersKpiCards
        total={stats?.totalUsers ?? total}
        inactiveCount={stats?.inactiveUsers ?? 0}
        todaySignups={stats?.todaySignups ?? 0}
        activeCount={stats?.activeUsers ?? 0}
        isLoading={isInitialLoading}
      />

      <UsersFilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
      />

      {errorMsg ? (
        <div className="flex items-center justify-between rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">
          <span>{errorMsg}</span>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={handleRefresh}
          >
            Retry
          </Button>
        </div>
      ) : null}

      <UsersTable
        users={users}
        isLoading={isInitialLoading}
        sortBy={filters.sortBy}
        sortDirection={filters.sortDirection}
        onSortChange={handleSortChange}
        page={filters.page}
        limit={filters.limit}
        topPagination={topPagination}
      />

      <CreateUserModal
        isOpen={isAddUserOpen}
        onClose={() => setIsAddUserOpen(false)}
        onCreated={handleRefresh}
      />
    </div>
  );
}
