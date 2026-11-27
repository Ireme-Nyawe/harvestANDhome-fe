import { apiRequest } from "@/lib/api";
import type { RegistrationInput, UserProfile } from "@/types/auth";

export const sellerService = {
  listDeliverers() {
    return apiRequest<UserProfile[]>("deliverers");
  },
  createDeliverer(input: Omit<RegistrationInput, "role">) {
    return apiRequest<Record<string, unknown>>("deliverers", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
};
