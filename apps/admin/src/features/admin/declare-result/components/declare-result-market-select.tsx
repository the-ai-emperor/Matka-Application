"use client";

import * as React from "react";
import {
  IconCheck,
  IconChevronDown,
  IconCircleDot,
  IconCircleHalf,
  IconX,
} from "@tabler/icons-react";
import { cn } from "@repo/ui/lib/utils";
import {
  DeclareResultMarketOptionsList,
  type AvailableMarketOption,
} from "./declare-result-market-options-list";

export interface DeclareResultMarketSelectProps {
  availableMarkets: AvailableMarketOption[];
  selectedMarketId: string;
  onSelectMarketId: (id: string) => void;
}

export function DeclareResultMarketSelect({
  availableMarkets,
  selectedMarketId,
  onSelectMarketId,
}: DeclareResultMarketSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const selectedOption = availableMarkets.find(
    (opt) => opt.market.id === selectedMarketId,
  );
  const [prevSelectedId, setPrevSelectedId] = React.useState(selectedMarketId);
  const [query, setQuery] = React.useState(selectedOption?.market.name || "");
  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  if (selectedMarketId !== prevSelectedId) {
    setPrevSelectedId(selectedMarketId);
    setQuery(selectedOption?.market.name || "");
  }

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setQuery(selectedOption ? selectedOption.market.name : "");
      }
    };
    if (isOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, selectedOption]);

  const filteredMarkets = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (
      !q ||
      (selectedOption && q === selectedOption.market.name.toLowerCase())
    ) {
      return availableMarkets;
    }
    return availableMarkets.filter((opt) =>
      opt.market.name.toLowerCase().includes(q),
    );
  }, [availableMarkets, query, selectedOption]);

  const handleSelect = (opt: AvailableMarketOption) => {
    onSelectMarketId(opt.market.id);
    setQuery(opt.market.name);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectMarketId("");
    setQuery("");
    inputRef.current?.focus();
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full text-left"
    >
      <div
        className={cn(
          "flex h-8 w-full items-center justify-between gap-1.5 rounded-md border border-primary/50 bg-background/80 px-2.5 py-1 text-xs shadow-xs transition-colors focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/40",
          isOpen && "border-primary ring-1 ring-primary/40",
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
              if (!e.target.value) onSelectMarketId("");
            }}
            placeholder="Select market..."
            className="min-w-0 flex-1 truncate bg-transparent text-xs font-bold text-foreground focus:outline-none"
          />
        </div>

        {selectedOption && (
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold",
              selectedOption.isFullDeclared
                ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-500"
                : selectedOption.isHalfDeclared
                  ? "border-amber-500/30 bg-amber-500/15 text-amber-500"
                  : "border-sky-500/30 bg-sky-500/15 text-sky-400",
            )}
          >
            {selectedOption.isFullDeclared ? (
              <IconCheck className="size-3 shrink-0" />
            ) : selectedOption.isHalfDeclared ? (
              <IconCircleHalf className="size-3 shrink-0" />
            ) : (
              <IconCircleDot className="size-3 shrink-0" />
            )}
            <span className="hidden sm:inline">
              {selectedOption.isFullDeclared
                ? "Declared"
                : selectedOption.isHalfDeclared
                  ? "Half"
                  : "New"}
            </span>
          </span>
        )}

        {selectedOption || query ? (
          <button
            type="button"
            onClick={handleClear}
            className="shrink-0 cursor-pointer rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <IconX className="size-3" />
          </button>
        ) : null}

        <button
          type="button"
          tabIndex={-1}
          onClick={() => {
            setIsOpen((prev) => !prev);
            inputRef.current?.focus();
          }}
          className="shrink-0 cursor-pointer p-0.5 text-muted-foreground hover:text-foreground"
        >
          <IconChevronDown
            className={cn(
              "size-3.5 transition-transform duration-200",
              isOpen && "rotate-180",
            )}
          />
        </button>
      </div>

      {isOpen && (
        <DeclareResultMarketOptionsList
          filteredMarkets={filteredMarkets}
          selectedMarketId={selectedMarketId}
          onSelect={handleSelect}
        />
      )}
    </div>
  );
}
