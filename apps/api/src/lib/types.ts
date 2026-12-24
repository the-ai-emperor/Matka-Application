import type { AdminActor, AuthUser } from "@repo/auth/types";

export interface AppVariables {
  requestId: string;
  user?: AuthUser;
  token?: string;
  admin?: AdminActor;
}

export interface AppEnv {
  Variables: AppVariables;
}
