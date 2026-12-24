"use client";

import * as React from "react";
import { AuthBootstrap } from "@repo/auth/components/auth-bootstrap";
import { getSessionAction } from "../actions/auth.actions";

export function MainAuthBootstrap({ children }: { children: React.ReactNode }) {
  return (
    <AuthBootstrap onGetSession={getSessionAction}>{children}</AuthBootstrap>
  );
}

