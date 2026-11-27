export const USER_ROLES = {
  ADMIN: "ADMIN",
  SELLER: "SELLER",
  BUYER: "BUYER",
  DELIVERER: "DELIVERER",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];
