"use client";

import * as React from "react";
import { IconCheck, IconClock, IconEdit } from "@tabler/icons-react";
import { PhoneLink } from "@repo/common/components/phone-link";
import type { AuthUser } from "@repo/auth/types";
import { Button } from "@repo/ui/components/ui/button";
import { Card, CardContent } from "@repo/ui/components/ui/card";
import { cn } from "@repo/ui/lib/utils";
import { ProfileMetaChips } from "./profile-meta-chips";

export interface ProfileHeaderCardProps {
  user: AuthUser;
  onEditProfile: () => void;
}

export function ProfileHeaderCard({
  user,
  onEditProfile,
}: ProfileHeaderCardProps) {
  const initial = (user.name || user.phone || "P").charAt(0).toUpperCase();

  const formattedJoinDate = React.useMemo(() => {
    if (!user.createdAt) return "Member";
    const d = new Date(user.createdAt);
    return Number.isNaN(d.getTime())
      ? "Member"
      : d.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  }, [user.createdAt]);

  return (
    <Card className="relative overflow-hidden border border-primary/20 bg-gradient-to-b from-primary/10 via-primary/5 to-card shadow-xs">
      <CardContent className="space-y-3.5 p-4">
        {/* Top Identity Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {/* Avatar with Ring & Status Indicator */}
            <div className="relative shrink-0">
              <div className="flex size-14 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary/90 to-primary/70 text-xl font-black text-primary-foreground shadow-md ring-2 ring-primary/30 select-none">
                <span>{initial}</span>
              </div>
              <div
                className={cn(
                  "absolute -right-1 -bottom-1 flex size-4 items-center justify-center rounded-full text-[9px] text-white ring-2 ring-card",
                  user.isVerified ? "bg-emerald-500" : "bg-amber-500",
                )}
                title={
                  user.isVerified ? "Verified Account" : "Unverified Account"
                }
              >
                {user.isVerified ? (
                  <IconCheck className="size-2.5 stroke-[3]" />
                ) : (
                  <IconClock className="size-2.5 stroke-[3]" />
                )}
              </div>
            </div>

            {/* Name and Phone */}
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="truncate text-base font-bold tracking-tight text-foreground">
                  {user.name || "Royal Player"}
                </h2>
              </div>

              <div className="flex items-center text-xs text-muted-foreground">
                <PhoneLink
                  phone={user.phone}
                  textClassName="text-xs text-muted-foreground"
                />
              </div>
            </div>
          </div>

          {/* Edit Profile Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={onEditProfile}
            className="h-8 shrink-0 gap-1 rounded-lg border-border/80 bg-card/80 px-2.5 text-xs font-semibold shadow-2xs transition-all hover:bg-accent active:scale-95"
          >
            <IconEdit className="size-3.5 text-muted-foreground" />
            <span>Edit</span>
          </Button>
        </div>

        {/* Joined Date & Player ID Highlights */}
        <ProfileMetaChips
          joinDate={formattedJoinDate}
          userId={user.id}
        />
      </CardContent>
    </Card>
  );
}
