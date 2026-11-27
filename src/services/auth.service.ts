import { apiRequest } from "@/lib/api";
import type { RegistrationInput, UserProfile } from "@/types/auth";

type PasswordResetInput = {
  new_password: string;
  confirm_new_password: string;
};

export const authService = {
  register(input: RegistrationInput) {
    return apiRequest<Record<string, unknown>>("register", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  login(input: { email: string; password: string }) {
    return apiRequest<Record<string, unknown>>("login", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  me() {
    return apiRequest<UserProfile>("me");
  },
  updateProfile(input: Partial<Pick<UserProfile, "first_name" | "last_name" | "phone" | "email">>) {
    return apiRequest<UserProfile>("me", { method: "PATCH", body: JSON.stringify(input) });
  },
  changeOwnPassword(input: PasswordResetInput & { current_password: string }) {
    return apiRequest<void>("me/password/", { method: "POST", body: JSON.stringify(input) });
  },
  resetDelivererPassword(userId: string, input: PasswordResetInput) {
    return apiRequest<void>(`deliverers/${encodeURIComponent(userId)}/password/`, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  resetAdminUserPassword(userId: string, input: PasswordResetInput) {
    return apiRequest<void>(`admin/users/${encodeURIComponent(userId)}/password/`, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  logout() {
    return apiRequest<{ success: true }>("logout", { method: "POST" });
  },
};
