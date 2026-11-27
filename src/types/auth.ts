import type { UserRole } from "@/constants/roles";

export type UserProfile = {
  id?: string;
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  role: UserRole;
  status?: string;
};

export type RegistrationInput = {
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  password: string;
  role: "BUYER" | "SELLER";
};
