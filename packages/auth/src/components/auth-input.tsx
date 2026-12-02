"use client";

import * as React from "react";
import { IconEye, IconEyeOff } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import { cn } from "@repo/ui/lib/utils";

export interface AuthInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "prefix"
> {
  label: string;
  error?: string;
  prefix?: React.ReactNode;
  icon?: React.ReactNode;
}

export const AuthInput = React.forwardRef<HTMLInputElement, AuthInputProps>(
  (
    { label, error, prefix, icon, type = "text", id, className, ...props },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    const [showPassword, setShowPassword] = React.useState(false);
    const isPassword = type === "password";
    const actualType = isPassword ? (showPassword ? "text" : "password") : type;

    return (
      <div className="flex w-full flex-col gap-1.5">
        <label
          htmlFor={inputId}
          className="block text-xs font-medium tracking-wider text-muted-foreground uppercase"
        >
          {label}
        </label>
        <div className="relative flex items-center">
          {prefix || icon ? (
            <div className="pointer-events-none absolute left-3 flex select-none items-center gap-1.5 text-muted-foreground">
              {icon}
              {prefix ? (
                <span className="border-r border-border/80 pr-1.5 text-xs font-semibold tracking-wide text-foreground/80">
                  {prefix}
                </span>
              ) : null}
            </div>
          ) : null}
          <Input
            ref={ref}
            id={inputId}
            type={actualType}
            aria-invalid={Boolean(error)}
            className={cn(
              "h-10 text-sm",
              prefix && icon
                ? "pl-[76px]"
                : prefix
                  ? "pl-14"
                  : icon
                    ? "pl-9"
                    : "pl-3",
              isPassword ? "pr-10" : "pr-3",
              error && "border-destructive focus-visible:ring-destructive/30",
              className,
            )}
            {...props}
          />
          {isPassword ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              tabIndex={-1}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Hide PIN" : "Show PIN"}
            >
              {showPassword ? <IconEyeOff /> : <IconEye />}
            </Button>
          ) : null}
        </div>
        {error ? (
          <p className="text-xs font-medium text-destructive">{error}</p>
        ) : null}
      </div>
    );
  },
);

AuthInput.displayName = "AuthInput";
