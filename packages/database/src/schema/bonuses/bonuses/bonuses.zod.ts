import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import { bonusesTable } from "./bonuses.table";

export const bonusSelectSchema = createSelectSchema(bonusesTable);

export const bonusInsertSchema = createInsertSchema(bonusesTable)
  .omit({
    id: true,
    is_deleted: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export const bonusUpdateSchema = createUpdateSchema(bonusesTable)
  .omit({
    id: true,
    is_deleted: true,
    created_at: true,
    updated_at: true,
  })
  .strict();
