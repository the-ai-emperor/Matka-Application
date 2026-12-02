"use client";

import * as React from "react";
import {
  IconChevronRight,
  IconKey,
  IconPhone,
  IconRefresh,
} from "@tabler/icons-react";
import { Card, CardContent } from "@repo/ui/components/ui/card";

export interface ProfileSecurityCardProps {
  onChangePassword: () => void;
  onResetPassword: () => void;
  onChangePhone: () => void;
}

export function ProfileSecurityCard({
  onChangePassword,
  onResetPassword,
  onChangePhone,
}: ProfileSecurityCardProps) {
  const items = [
    {
      title: "Change Password",
      description: "Update password with your current credentials",
      icon: IconKey,
      action: onChangePassword,
    },
    {
      title: "Reset Password via OTP",
      description:
        "Send a one-time reset code to your registered mobile number",
      icon: IconRefresh,
      action: onResetPassword,
    },
    {
      title: "Change Mobile Number",
      description: "Update your account login mobile number",
      icon: IconPhone,
      action: onChangePhone,
    },
  ];

  return (
    <Card className="border-border/70 shadow-xs" size="sm">
      <CardContent className="space-y-1 p-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              onClick={item.action}
              className="group flex w-full cursor-pointer items-center justify-between rounded-lg p-2.5 text-left transition-colors hover:bg-muted/40 active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary/15">
                  <Icon className="size-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground transition-colors group-hover:text-primary">
                    {item.title}
                  </h4>
                </div>
              </div>

              <IconChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
            </button>
          );
        })}
      </CardContent>
    </Card>
  );
}

