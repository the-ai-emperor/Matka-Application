import "server-only";
import { DrizzleQueryError } from "drizzle-orm";
import { dbErrors, type DbErrorDefinition } from "../errors";

export type DbErrorKind = DbErrorDefinition["kind"] | "internal";

export interface DbErrorInfo {
  readonly mapped: boolean;
  readonly code: string;
  readonly kind: DbErrorKind;
  readonly constraint?: string;
}

interface PgErrorLike {
  code?: string;
  constraint?: string;
  message?: string;
}

function extractPgError(error: unknown): PgErrorLike | null {
  let current: unknown = error;

  for (let depth = 0; depth < 4 && current; depth += 1) {
    if (current instanceof DrizzleQueryError) {
      current = current.cause;
      continue;
    }

    if (typeof current === "object") {
      const candidate = current as PgErrorLike & { cause?: unknown };
      if (typeof candidate.code === "string") {
        return candidate;
      }
      current = candidate.cause;
      continue;
    }

    break;
  }

  return null;
}

const PG_CODE_FALLBACKS: Record<string, Pick<DbErrorInfo, "code" | "kind">> = {
  "23505": { code: "DUPLICATE_RECORD", kind: "conflict" },
  "23503": { code: "INVALID_REFERENCE", kind: "validation" },
  "23502": { code: "MISSING_REQUIRED_FIELD", kind: "validation" },
  "23514": { code: "CONSTRAINT_VIOLATION", kind: "validation" },
};

export function mapDbError(error: unknown): DbErrorInfo {
  const pgError = extractPgError(error);
  if (!pgError) {
    return { mapped: false, code: "DB_ERROR", kind: "internal" };
  }

  if (pgError.constraint) {
    const constraintDef = dbErrors.constraints[pgError.constraint];
    if (constraintDef) {
      return {
        mapped: true,
        code: constraintDef.code,
        kind: constraintDef.kind,
        constraint: pgError.constraint,
      };
    }
  }

  if (pgError.message) {
    const raisedByMessage = dbErrors.raisedCodes[pgError.message];
    if (raisedByMessage) {
      return {
        mapped: true,
        code: raisedByMessage.code,
        kind: raisedByMessage.kind,
      };
    }
  }

  if (pgError.code) {
    const raisedByCode = dbErrors.raisedCodes[pgError.code];
    if (raisedByCode) {
      return {
        mapped: true,
        code: raisedByCode.code,
        kind: raisedByCode.kind,
      };
    }

    const fallback = PG_CODE_FALLBACKS[pgError.code];
    if (fallback) {
      return {
        mapped: true,
        code: fallback.code,
        kind: fallback.kind,
        constraint: pgError.constraint,
      };
    }
  }

  return { mapped: false, code: "DB_ERROR", kind: "internal" };
}
