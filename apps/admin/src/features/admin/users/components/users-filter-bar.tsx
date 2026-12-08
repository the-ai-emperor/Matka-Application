"use client";

import * as React from "react";
import { IconFilter, IconSearch, IconX } from "@tabler/icons-react";
import type { AdminListUsersInput } from "@repo/auth/schemas";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";

export type UsersFilterState = Required<
  Pick<
    AdminListUsersInput,
    "userType" | "status" | "sortBy" | "sortDirection" | "page" | "limit"
  >
> & {
  search: string;
};

export interface UsersFilterBarProps {
  filters: UsersFilterState;
  onFilterChange: (updates: Partial<UsersFilterState>) => void;
}

export function UsersFilterBar({
  filters,
  onFilterChange,
}: UsersFilterBarProps) {
  const [searchInput, setSearchInput] = React.useState(filters.search);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        onFilterChange({ search: searchInput, page: 1 });
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput, filters.search, onFilterChange]);

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border/80 bg-card p-3 shadow-xs md:flex-row md:items-center md:justify-between">
      <div className="relative min-w-[200px] max-w-md flex-1">
        <IconSearch className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="pr-8 pl-9"
          aria-label="Search users"
        />
        {searchInput ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => {
              setSearchInput("");
              onFilterChange({ search: "", page: 1 });
            }}
            className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <IconX className="size-3.5" />
          </Button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <div className="mr-1 flex items-center gap-1.5 text-muted-foreground">
          <IconFilter className="size-3.5" />
          <span>Filters:</span>
        </div>

        <Select
          value={filters.userType}
          onValueChange={(val) => {
            if (!val) return;
            onFilterChange({
              userType: val as UsersFilterState["userType"],
              page: 1,
            });
          }}
        >
          <SelectTrigger
            size="sm"
            className="h-8 min-w-32 text-xs"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="admin">Admins</SelectItem>
              <SelectItem value="user">Players</SelectItem>
              <SelectItem value="demo">Demo</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select
          value={filters.status}
          onValueChange={(val) => {
            if (!val) return;
            onFilterChange({
              status: val as UsersFilterState["status"],
              page: 1,
            });
          }}
        >
          <SelectTrigger
            size="sm"
            className="h-8 min-w-36 text-xs"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active Only</SelectItem>
              <SelectItem value="inactive">Inactive Only</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
