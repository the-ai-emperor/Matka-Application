"use client";

import * as React from "react";
import { useAction } from "next-safe-action/hooks";
import { IconLoader2, IconLock, IconPhone } from "@tabler/icons-react";
import { AuthInput } from "@repo/auth/components/auth-input";
import { PhoneInput } from "@repo/auth/components/phone-input";
import { PinInput } from "@repo/auth/components/pin-input";
import {
  adminCreateUserSchema,
  type AdminCreateUserInput,
} from "@repo/auth/schemas";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";
import { createUserAction } from "../actions/admin-users.actions";

export interface CreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

type FieldErrors = Partial<Record<keyof AdminCreateUserInput, string>>;

export function CreateUserModal({
  isOpen,
  onClose,
  onCreated,
}: CreateUserModalProps) {
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [pin, setPin] = React.useState("");
  const [userType, setUserType] =
    React.useState<AdminCreateUserInput["userType"]>("user");
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({});
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const { executeAsync, isExecuting } = useAction(createUserAction);

  const resetForm = () => {
    setName("");
    setPhone("");
    setPin("");
    setUserType("user");
    setFieldErrors({});
    setErrorMsg(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = adminCreateUserSchema.safeParse({
      name,
      phone,
      pin,
      userType,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof AdminCreateUserInput | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    const res = await executeAsync(parsed.data);
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    if (res?.validationErrors) {
      setErrorMsg("Please check your input and try again.");
      return;
    }

    handleClose();
    onCreated();
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create User</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3.5"
        >
          {errorMsg ? (
            <div className="rounded-md border border-destructive/20 bg-destructive/10 p-2.5 text-xs text-destructive">
              {errorMsg}
            </div>
          ) : null}

          <AuthInput
            label="Full Name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) {
                setFieldErrors((prev) => ({ ...prev, name: undefined }));
              }
            }}
            error={fieldErrors.name}
            disabled={isExecuting}
          />

          <PhoneInput
            label="Mobile Number"
            icon={<IconPhone className="size-3.5" />}
            value={phone}
            onChange={(val) => {
              setPhone(val);
              if (fieldErrors.phone) {
                setFieldErrors((prev) => ({ ...prev, phone: undefined }));
              }
            }}
            error={fieldErrors.phone}
            disabled={isExecuting}
          />

          <PinInput
            label="Password (PIN)"
            icon={<IconLock className="size-3.5" />}
            value={pin}
            onChange={(val) => {
              setPin(val);
              if (fieldErrors.pin) {
                setFieldErrors((prev) => ({ ...prev, pin: undefined }));
              }
            }}
            error={fieldErrors.pin}
            disabled={isExecuting}
          />

          <div className="flex flex-col gap-1.5">
            <label className="block text-xs font-medium tracking-wider text-muted-foreground uppercase">
              User Type
            </label>
            <Select
              value={userType}
              onValueChange={(val) => {
                if (!val) return;
                setUserType(val as AdminCreateUserInput["userType"]);
              }}
              disabled={isExecuting}
            >
              <SelectTrigger className="h-10 w-full text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="demo">Demo</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            {fieldErrors.userType ? (
              <p className="text-xs font-medium text-destructive">
                {fieldErrors.userType}
              </p>
            ) : null}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClose}
              disabled={isExecuting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isExecuting}
            >
              {isExecuting ? (
                <IconLoader2
                  data-icon="inline-start"
                  className="animate-spin"
                />
              ) : null}
              <span>Create</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
