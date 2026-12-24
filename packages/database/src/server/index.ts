import "server-only";

export {
  db,
  getDb,
  withTransaction,
  type Database,
  type DbTransaction,
} from "./client";
export { mapDbError, type DbErrorInfo, type DbErrorKind } from "./map-db-error";
export {
  ADMIN_USER_DATA_SCOPE_SLUG,
  buildAdminUserScopeCondition,
  buildAdminUserScopeSql,
  getAdminUserDataScope,
  invalidateAdminUserDataScopeCache,
  parseAdminUserDataScope,
  type AdminUserDataScope,
} from "./admin-scope";
