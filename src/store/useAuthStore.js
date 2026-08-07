import { create } from "zustand";
import { axiosInstance } from "../lib/axios";


import showGlassToast from "../components/layouts/Notification";





export const useAuthStore = create((set, get) => ({
  authUser: null,

  // Loading states
  isSigningUp: false,
  isLoggingIn: false,
  isCheckingAuth: true,
  isSendingOtp: false,
  isVerifyingOtp: false,
  isCreatingAccount: false,
  isSavingOpeningBalance: false,

  onlineUsers: [],
  socket: null,

  // ================= CHECK AUTH =================
  checkAuth: async () => {
    try {
      const res = await axiosInstance.get("/auth/check");
      set({ authUser: res.data });
    } catch {
      // No authenticated session — expected on first visit / after logout,
      // not an error worth logging.
      set({ authUser: null });
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  // ================= SEND OTP (registration step 1: name + email) =================
  sendOtp: async (data) => {
    set({ isSendingOtp: true });
    try {
      const res = await axiosInstance.post("/auth/send-otp", data);

      showGlassToast(res.data.message || "OTP sent successfully", "success");
      return res.data;
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to send OTP",
        "error"
      );
      throw error;
    } finally {
      set({ isSendingOtp: false });
    }
  },

  // ================= VERIFY OTP (registration step 2) =================
  // Only marks the pending registration as verified — does NOT log the user in.
  verifyOtp: async (data) => {
    set({ isVerifyingOtp: true });
    try {
      const res = await axiosInstance.post("/auth/verify-otp", data);

      showGlassToast(
        res.data.message || "Email verified successfully",
        "success"
      );
      return res.data;
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to verify OTP",
        "error"
      );
      throw error;
    } finally {
      set({ isVerifyingOtp: false });
    }
  },

  // ================= CREATE ACCOUNT (registration step 3) =================
  // Sets the password, creates the real user, and logs them in (sets authUser).
  createAccount: async (data) => {
    set({ isCreatingAccount: true });
    try {
      const res = await axiosInstance.post("/auth/create-account", data);
      set({ authUser: res.data.user || res.data });

      showGlassToast(
        res.data.message || "Account created successfully",
        "success"
      );
      return res.data;
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to create account",
        "error"
      );
      throw error;
    } finally {
      set({ isCreatingAccount: false });
    }
  },

  // ================= LOGIN =================
  login: async (data) => {
    set({ isLoggingIn: true });
    try {
      const res = await axiosInstance.post("/auth/login", data);
      set({ authUser: res.data });
    showGlassToast("Logged in successfully", "success");
    } catch (error) {
        showGlassToast(
  error.response?.data?.message || "Invalid email or password",
  "error"
);
    } finally {
      set({ isLoggingIn: false });
    }
  },

  // ================= SAVE OPENING BALANCE =================
  // One action, two callers: the mandatory onboarding screen (first time)
  // and the Settings "Edit" flow (afterwards) — both hit the same endpoint
  // and both just need authUser refreshed with the saved values.
  saveOpeningBalance: async (openingBalance) => {
    set({ isSavingOpeningBalance: true });
    try {
      const res = await axiosInstance.patch("/user/opening-balance", { openingBalance });
      set({ authUser: { ...get().authUser, ...res.data.user } });
      showGlassToast(res.data.message || "Opening balance saved", "success");
      return res.data;
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to save opening balance",
        "error"
      );
      throw error;
    } finally {
      set({ isSavingOpeningBalance: false });
    }
  },

  // ================= LOGOUT =================
  logout: async () => {
    try {
      await axiosInstance.post("/auth/logout");
      set({ authUser: null });
      showGlassToast("Logged out successfully", "success");
    } catch (error) {
           showGlassToast(
  error.response?.data?.message || "Failed to logout",
  "error"
);
    }
  },
}));
