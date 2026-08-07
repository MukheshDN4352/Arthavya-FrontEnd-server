import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import showGlassToast from "../components/layouts/Notification";

// Bill status is date-derived (Pending/Due Today/Overdue just depend on
// "today"), so unlike Category/Timeline data this is never cached across
// visits — the Bills & Dues page refetches its active/completed lists
// every time it mounts.
export const useBillStore = create((set, get) => ({
  activeBills: [],
  completedBills: [],
  isFetchingActive: false,
  isFetchingCompleted: false,

  isCreatingTemplate: false,
  isUpdatingTemplate: false,
  isDeletingTemplate: false,

  selectedInstanceDetails: null,
  isFetchingDetails: false,

  isSettling: false,

  upcomingSummary: { upcomingTotal: 0, count: 0, topBills: [] },
  isFetchingUpcomingSummary: false,

  // Bills reservable inside a budget's date range (Create Budget flow only —
  // unpaid, due within [startDate, endDate]). Kept separate from
  // activeBills/completedBills so this transient, form-scoped fetch never
  // clobbers the Bills & Dues page's own lists.
  billsInRange: [],
  isFetchingBillsInRange: false,

  fetchActiveBills: async () => {
    set({ isFetchingActive: true });
    try {
      const res = await axiosInstance.get("/bills/instances", { params: { tab: "active" } });
      set({ activeBills: res.data });
    } catch (error) {
      showGlassToast(error.response?.data?.message || "Failed to load active bills", "error");
    } finally {
      set({ isFetchingActive: false });
    }
  },

  fetchCompletedBills: async () => {
    set({ isFetchingCompleted: true });
    try {
      const res = await axiosInstance.get("/bills/instances", { params: { tab: "completed" } });
      set({ completedBills: res.data });
    } catch (error) {
      showGlassToast(error.response?.data?.message || "Failed to load completed bills", "error");
    } finally {
      set({ isFetchingCompleted: false });
    }
  },

  createTemplate: async (data) => {
    set({ isCreatingTemplate: true });
    try {
      const res = await axiosInstance.post("/bills/templates", data);
      showGlassToast("Bill created successfully", "success");
      await get().fetchActiveBills();
      return res.data;
    } catch (error) {
      showGlassToast(error.response?.data?.message || "Failed to create bill", "error");
      throw error;
    } finally {
      set({ isCreatingTemplate: false });
    }
  },

  updateTemplate: async (id, data) => {
    set({ isUpdatingTemplate: true });
    try {
      const res = await axiosInstance.patch(`/bills/templates/${id}`, data);
      showGlassToast("Bill updated successfully", "success");
      await Promise.all([get().fetchActiveBills(), get().fetchCompletedBills(), get().fetchUpcomingSummary()]);
      return res.data;
    } catch (error) {
      showGlassToast(error.response?.data?.message || "Failed to update bill", "error");
      throw error;
    } finally {
      set({ isUpdatingTemplate: false });
    }
  },

  // Deletes the recurring bill and any of its still-unpaid instances.
  // Already-paid instances are real financial history and are left alone
  // (see billController.deleteBillTemplate) — refetching both tabs after
  // the delete is what makes any surviving paid instance still show up
  // correctly under Completed Bills.
  deleteTemplate: async (id) => {
    set({ isDeletingTemplate: true });
    try {
      await axiosInstance.delete(`/bills/templates/${id}`);
      showGlassToast("Bill deleted successfully", "success");
      await Promise.all([get().fetchActiveBills(), get().fetchCompletedBills(), get().fetchUpcomingSummary()]);
    } catch (error) {
      showGlassToast(error.response?.data?.message || "Failed to delete bill", "error");
      throw error;
    } finally {
      set({ isDeletingTemplate: false });
    }
  },

  fetchInstanceDetails: async (id) => {
    set({ isFetchingDetails: true, selectedInstanceDetails: null });
    try {
      const res = await axiosInstance.get(`/bills/instances/${id}`);
      set({ selectedInstanceDetails: res.data });
      return res.data;
    } catch (error) {
      showGlassToast(error.response?.data?.message || "Failed to load bill details", "error");
      return null;
    } finally {
      set({ isFetchingDetails: false });
    }
  },

  clearInstanceDetails: () => set({ selectedInstanceDetails: null }),

  settleBill: async (id, { notes, attachments }) => {
    set({ isSettling: true });
    try {
      const res = await axiosInstance.post(`/bills/instances/${id}/settle`, { notes, attachments });
      showGlassToast("Bill settled successfully", "success");
      await Promise.all([get().fetchActiveBills(), get().fetchUpcomingSummary()]);
      return res.data;
    } catch (error) {
      showGlassToast(error.response?.data?.message || "Failed to settle bill", "error");
      throw error;
    } finally {
      set({ isSettling: false });
    }
  },

  fetchUpcomingSummary: async () => {
    set({ isFetchingUpcomingSummary: true });
    try {
      const res = await axiosInstance.get("/bills/upcoming-summary");
      set({ upcomingSummary: res.data });
    } catch (error) {
      showGlassToast(error.response?.data?.message || "Failed to load upcoming bills", "error");
    } finally {
      set({ isFetchingUpcomingSummary: false });
    }
  },

  // Reuses the existing GET /bills/instances date-range filter — omitting
  // `tab` defaults the backend to "active" (status: unpaid), which is
  // exactly what's reservable against a new budget.
  fetchBillsInRange: async (startDate, endDate) => {
    set({ isFetchingBillsInRange: true });
    try {
      const res = await axiosInstance.get("/bills/instances", { params: { startDate, endDate } });
      set({ billsInRange: res.data });
      return res.data;
    } catch (error) {
      showGlassToast(error.response?.data?.message || "Failed to load bills for this date range", "error");
      set({ billsInRange: [] });
      return [];
    } finally {
      set({ isFetchingBillsInRange: false });
    }
  },

  clearBillsInRange: () => set({ billsInRange: [] }),
}));
