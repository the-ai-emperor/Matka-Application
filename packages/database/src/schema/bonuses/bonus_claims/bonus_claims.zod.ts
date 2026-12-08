import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod";
import { bonusClaimsTable } from "./bonus_claims.table";

export const bonusClaimSelectSchema = createSelectSchema(bonusClaimsTable);

export const bonusClaimInsertSchema = createInsertSchema(bonusClaimsTable)
  .omit({
    id: true,
    created_at: true,
  })
  .strict();
