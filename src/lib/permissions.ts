type Permissions = Record<string, string[]>;

export function hasPermission(
  permissions: Permissions,
  module: string,
  action: string
): boolean {
  if (!permissions) return false;
  const modulePerms = permissions[module];
  if (!modulePerms) return false;
  return modulePerms.includes("*") || modulePerms.includes(action);
}

export function isSuperAdmin(role: string): boolean {
  return role === "super-admin";
}

export function canAccess(role: string, permissions: Permissions, module: string, action = "view"): boolean {
  if (isSuperAdmin(role)) return true;
  return hasPermission(permissions, module, action);
}

export const MODULES = [
  "cms", "page-builder", "menu-builder", "form-builder",
  "products", "services", "blogs", "crm", "hr",
  "analytics", "notifications", "seo", "media", "domains",
  "users", "roles", "settings", "audit-logs",
] as const;

export type Module = typeof MODULES[number];

export const DEFAULT_ROLE_PERMISSIONS: Record<string, Permissions> = {
  "super-admin": Object.fromEntries(MODULES.map((m) => [m, ["*"]])),
  "admin": Object.fromEntries(MODULES.map((m) => [m, ["view", "create", "edit", "delete"]])),
  "content-manager": { cms: ["view", "create", "edit"], "page-builder": ["view", "create", "edit"], blogs: ["view", "create", "edit"], media: ["view", "create"] },
  "sales-user": { crm: ["view", "create", "edit"], notifications: ["view"] },
  "hr-user": { hr: ["view", "create", "edit"], notifications: ["view"] },
  "viewer": Object.fromEntries(MODULES.map((m) => [m, ["view"]])),
};
