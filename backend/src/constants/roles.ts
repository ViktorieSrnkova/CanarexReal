export const ROLES = {
  ADMIN: 1,
  USER: 2,
  SUPERADMIN: 3,
} as const;

export const ADMIN_ROLES: number[] = [ROLES.ADMIN, ROLES.SUPERADMIN];
