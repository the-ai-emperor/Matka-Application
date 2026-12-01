import { defineRelations } from "drizzle-orm";

/**
 * Composes relation parts from `*.relation.ts` modules and rejects duplicate
 * root table keys before registering with Drizzle Relations v2.
 */
export function composeRelationParts<TPart extends Record<string, unknown>>(
  parts: readonly TPart[],
): TPart {
  const merged: Record<string, unknown> = {};

  for (const part of parts) {
    for (const key of Object.keys(part)) {
      if (Object.hasOwn(merged, key)) {
        throw new Error(`Duplicate relation root key: "${key}"`);
      }
      merged[key] = part[key];
    }
  }

  return merged as TPart;
}

export const relations = defineRelations({});
