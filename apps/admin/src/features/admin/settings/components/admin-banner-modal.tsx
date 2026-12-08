"use client";

import * as React from "react";
import { IconArrowRight, IconLoader2, IconSparkles } from "@tabler/icons-react";
import type { AnnouncementBannerData } from "@repo/settings/types";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { Input } from "@repo/ui/components/ui/input";
import { cn } from "@repo/ui/lib/utils";

interface AdminBannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: AnnouncementBannerData;
  onSave: (data: AnnouncementBannerData) => Promise<void>;
  isSaving: boolean;
}

export function AdminBannerModal({
  isOpen,
  onClose,
  initialData,
  onSave,
  isSaving,
}: AdminBannerModalProps) {
  const [data, setData] = React.useState<AnnouncementBannerData>(initialData);

  React.useEffect(() => {
    if (isOpen) {
      setData(initialData);
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || !data.title?.trim()) return;
    await onSave(data);
    onClose();
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Announcement Banner</DialogTitle>
          <DialogDescription>
            Configure banner title, description, and action link.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="space-y-3.5"
        >
          <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-muted/30 p-2.5">
            <input
              type="checkbox"
              checked={data.is_active !== false}
              onChange={(e) =>
                setData((p) => ({ ...p, is_active: e.target.checked }))
              }
              className="size-4 rounded accent-primary"
            />
            <span className="text-xs font-bold text-foreground">
              Active on User App
            </span>
          </label>

          <div className="space-y-1">
            <label className="text-xs font-bold text-foreground">
              Banner Title *
            </label>
            <Input
              type="text"
              required
              value={data.title}
              onChange={(e) =>
                setData((p) => ({ ...p, title: e.target.value }))
              }
              className="h-8 bg-background text-xs text-foreground"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-foreground">
              Description (Optional)
            </label>
            <textarea
              rows={2}
              value={data.description ?? ""}
              onChange={(e) =>
                setData((p) => ({ ...p, description: e.target.value }))
              }
              className="w-full resize-none rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-bold text-foreground">
                Action Link
              </label>
              <Input
                type="text"
                value={data.action_link ?? ""}
                onChange={(e) =>
                  setData((p) => ({ ...p, action_link: e.target.value }))
                }
                className="h-8 bg-background text-xs text-foreground"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-foreground">
                Button Label
              </label>
              <Input
                type="text"
                value={data.action_label ?? ""}
                onChange={(e) =>
                  setData((p) => ({ ...p, action_label: e.target.value }))
                }
                className="h-8 bg-background text-xs text-foreground"
              />
            </div>
          </div>

          <div className="border-t border-border/50 pt-2">
            <div className="rounded-xl border border-primary/25 bg-gradient-to-br from-primary/15 via-primary/5 to-card p-3 shadow-xs">
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
                  <IconSparkles className="size-3" />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="truncate text-xs leading-snug font-bold text-foreground">
                    {data.title || "Banner title preview"}
                  </p>
                  {data.description ? (
                    <p className="line-clamp-1 text-[11px] text-muted-foreground">
                      {data.description}
                    </p>
                  ) : null}
                  {data.action_link ? (
                    <div className="pt-1">
                      <span className="inline-flex items-center gap-1 rounded-md bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                        {data.action_label || "View Details"}
                        <IconArrowRight className="size-2.5" />
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isSaving}
              className="text-xs font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving || !data.title?.trim()}
              className={cn(
                "gap-1.5 text-xs font-semibold shadow-xs transition-all",
                isSaving && "pointer-events-none cursor-not-allowed opacity-80",
              )}
            >
              {isSaving ? (
                <IconLoader2 className="size-3.5 animate-spin" />
              ) : null}
              <span>{isSaving ? "Saving..." : "Save Banner"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
