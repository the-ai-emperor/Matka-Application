"use client";

import * as React from "react";
import { IconPlus, IconRoute, IconX } from "@tabler/icons-react";
import { COMMON_APP_ROUTES } from "@repo/bonuses/types";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";

interface BonusRouteSelectorProps {
  selectedRoutes: string[];
  onChange: (routes: string[]) => void;
}

export function BonusRouteSelector({
  selectedRoutes,
  onChange,
}: BonusRouteSelectorProps) {
  const [inputVal, setInputVal] = React.useState("");

  const handleAddRoute = (pathToAdd?: string) => {
    let path = (pathToAdd || inputVal).trim();
    if (!path) return;
    if (!path.startsWith("/")) {
      path = `/${path}`;
    }
    if (!selectedRoutes.includes(path)) {
      onChange([...selectedRoutes, path]);
    }
    if (!pathToAdd) {
      setInputVal("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddRoute();
    }
  };

  const handleRemoveRoute = (pathToRemove: string) => {
    onChange(selectedRoutes.filter((p) => p !== pathToRemove));
  };

  const unusedCommonRoutes = COMMON_APP_ROUTES.filter(
    (r) => !selectedRoutes.includes(r.path),
  );

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-foreground">
        Display Banner On Routes
      </label>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Input
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="/funds"
            className="h-9 font-mono text-xs"
          />
        </div>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => handleAddRoute()}
          disabled={!inputVal.trim()}
          className="h-9 shrink-0 cursor-pointer gap-1 px-3 text-xs font-semibold"
        >
          <IconPlus className="size-3.5" />
          <span>Add</span>
        </Button>
      </div>

      {unusedCommonRoutes.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[10px] font-medium text-muted-foreground">
            Quick add:
          </span>
          {unusedCommonRoutes.map((r) => (
            <button
              key={r.path}
              type="button"
              onClick={() => handleAddRoute(r.path)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border/50 bg-muted/60 px-2 py-0.5 font-mono text-[10px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <IconPlus className="size-2.5" />
              <span>{r.path}</span>
            </button>
          ))}
        </div>
      )}

      <div className="min-h-12.5 rounded-lg border border-border/70 bg-card p-2">
        {selectedRoutes.length === 0 ? (
          <p className="py-2 text-center text-[11px] text-muted-foreground">
            No routes configured. Enter a route above and click Add.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {selectedRoutes.map((route) => (
              <span
                key={route}
                className="inline-flex items-center gap-1.5 rounded-md border border-primary/25 bg-primary/10 px-2.5 py-1 font-mono text-xs text-primary shadow-2xs"
              >
                <IconRoute className="size-3 shrink-0" />
                <span>{route}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveRoute(route)}
                  className="cursor-pointer rounded-full p-0.5 transition-colors hover:bg-primary/20 hover:text-primary"
                  aria-label={`Remove ${route}`}
                >
                  <IconX className="size-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

