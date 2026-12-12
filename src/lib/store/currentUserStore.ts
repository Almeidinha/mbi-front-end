"use client"

import { create } from "zustand";
import { BIUserDTO } from "@/lib/types/User";

interface CurrentUserState {
  user: BIUserDTO | undefined;
  setUser: (user: BIUserDTO | undefined) => void;
}

/**
 * Holds the authenticated user's full profile (numeric id, userGroup, ...),
 * fetched from the backend after sign-in. Replaces the previous Redux slice.
 */
export const useCurrentUserStore = create<CurrentUserState>((set) => ({
  user: undefined,
  setUser: (user) => set({ user }),
}));
