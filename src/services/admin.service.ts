import { apiRequest } from "@/lib/api";
import type { UserProfile } from "@/types/auth";

export const adminService = {
  pendingSellers() {
    return apiRequest<UserProfile[]>("admin/sellers/pending");
  },
  approveSeller(userId: string) {
    return apiRequest<Record<string, unknown>>(
      `admin/sellers/${encodeURIComponent(userId)}/approve`,
      { method: "POST" },
    );
  },
  toggleSellerStatus(userId: string) {
    return apiRequest<Record<string, unknown>>(
      `admin/sellers/${encodeURIComponent(userId)}/status`,
      { method: "POST" },
    );
  },
  usersByRole() {
    return apiRequest<{
      buyers: UserProfile[];
      sellers: Array<UserProfile & { deliverers: UserProfile[] }>;
    }>("admin/users");
  },
};
