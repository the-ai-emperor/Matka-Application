"use client";

import * as React from "react";
import { useAction } from "next-safe-action/hooks";
import { IconCheck, IconUser } from "@tabler/icons-react";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import { siteConfig } from "@repo/config";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { Input } from "@repo/ui/components/ui/input";
import { updateOwnProfileAction } from "../actions/profile.actions";

export interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentName: string;
}

export function EditProfileModal({
  isOpen,
  onClose,
  currentName,
}: EditProfileModalProps) {
  const [name, setName] = React.useState(currentName);
  const [error, setError] = React.useState("");
  const token = useAuthStore((s) => s.token);
  const setSession = useAuthStore((s) => s.setSession);
  const { executeAsync, isExecuting } = useAction(updateOwnProfileAction);

  React.useEffect(() => {
    if (isOpen) {
      setName(currentName);
      setError("");
    }
  }, [isOpen, currentName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Please enter a valid display name");
      return;
    }

    setError("");
    const res = await executeAsync({ name: trimmed });
    if (res?.serverError?.message) {
      setError(res.serverError.message);
      return;
    }
    if (res?.validationErrors) {
      setError("Please enter a valid display name");
      return;
    }
    if (res?.data) {
      setSession({ user: res.data, token: token ?? "" });
    }
    onClose();
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogDescription>
            Update your display name across {siteConfig.name}.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          {error ? (
            <div className="rounded-md border border-destructive/20 bg-destructive/10 p-2.5 text-xs text-destructive">
              {error}
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-foreground">
              Full Name / Display Name
            </label>
            <div className="relative">
              <IconUser className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
                className="h-9 pl-9 text-xs"
                autoFocus
                disabled={isExecuting}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isExecuting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isExecuting || !name.trim()}
              className="gap-1.5"
            >
              <IconCheck className="size-4" />
              <span>{isExecuting ? "Saving..." : "Save Changes"}</span>
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
