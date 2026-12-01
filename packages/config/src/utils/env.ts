export const envs = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  APP_ENV: process.env.APP_ENV ?? "development",
  SITE_URL: process.env.SITE_URL || "",
  DB_URL: process.env.DB_URL || "",
} as const;

export type Envs = typeof envs;
