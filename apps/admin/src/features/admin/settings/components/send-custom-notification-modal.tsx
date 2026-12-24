"use client";

import * as React from "react";
import { IconLoader2, IconSend } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { Input } from "@repo/ui/components/ui/input";
import { adminApiRequest } from "@/lib/api-client";

interface BroadcastResponse {
  skipped?: boolean;
  reason?: string;
  topicSent: boolean;
  messageId?: string;
}

export interface SendCustomNotificationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SendCustomNotificationModal({
  open,
  onOpenChange,
}: SendCustomNotificationModalProps) {
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [link, setLink] = React.useState("");
  const [isSending, setIsSending] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      setFeedback({
        type: "error",
        message: "Please enter both a title and a message.",
      });
      return;
    }

    setIsSending(true);
    setFeedback(null);
    try {
      const res = await adminApiRequest<BroadcastResponse>(
        "/api/v1/admin/notifications/send",
        {
          method: "POST",
          body: {
            title: title.trim(),
            body: body.trim(),
            link: link.trim() || undefined,
          },
        },
      );

      if (res.skipped) {
        setFeedback({
          type: "error",
          message: res.reason || "Notification sending is currently disabled.",
        });
        return;
      }

      if (!res.topicSent) {
        setFeedback({
          type: "error",
          message: res.reason || "Failed to send notification to topic.",
        });
        return;
      }

      setTitle("");
      setBody("");
      setLink("");
      setFeedback(null);
      onOpenChange(false);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Failed to send notification.",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setFeedback(null);
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-w-md gap-4 rounded-2xl p-5">
        <DialogHeader>
          <DialogTitle className="text-base font-bold">
            Send Custom Notification
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-3.5"
        >
          {feedback ? (
            <div
              role="status"
              className={
                feedback.type === "success"
                  ? "rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-600 dark:text-emerald-400"
                  : "rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
              }
            >
              {feedback.message}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <label
              htmlFor="notif-title"
              className="text-xs font-semibold text-foreground"
            >
              Title
            </label>
            <Input
              id="notif-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              disabled={isSending}
              className="h-9 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="notif-body"
              className="text-xs font-semibold text-foreground"
            >
              Message
            </label>
            <textarea
              id="notif-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={500}
              rows={3}
              disabled={isSending}
              className="flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-xs shadow-xs placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="notif-link"
              className="text-xs font-semibold text-foreground"
            >
              Link
            </label>
            <Input
              id="notif-link"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              maxLength={500}
              disabled={isSending}
              className="h-9 text-xs"
            />
          </div>

          <DialogFooter className="pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={isSending}
              className="h-9 text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSending}
              className="h-9 gap-1.5 text-xs font-semibold"
            >
              {isSending ? (
                <IconLoader2 className="size-3.5 animate-spin" />
              ) : (
                <IconSend className="size-3.5" />
              )}
              <span>{isSending ? "Sending..." : "Send Notification"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
