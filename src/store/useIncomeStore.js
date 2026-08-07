import { create } from "zustand";
import { parse } from "date-fns";
import { axiosInstance } from "../lib/axios";
import showGlassToast from "../components/layouts/Notification";

// Translates useTransactionFilters' state (raw "dd-MM-yyyy" strings, "all"
// as the no-op category) into the query params GET /income/get actually
// expects — omitting anything at its default so a blank filter set still
// hits the endpoint bare, exactly like before this feature existed.
const buildIncomeParams = (filters = {}) => {
  const params = {};
  if (filters.search) params.search = filters.search;
  if (filters.category && filters.category !== "all") params.category = filters.category;
  if (filters.startDate) {
    const parsed = parse(filters.startDate, "dd-MM-yyyy", new Date());
    parsed.setHours(0, 0, 0, 0);
    params.startDate = parsed.toISOString();
  }
  if (filters.endDate) {
    const parsed = parse(filters.endDate, "dd-MM-yyyy", new Date());
    parsed.setHours(23, 59, 59, 999);
    params.endDate = parsed.toISOString();
  }
  return params;
};

export const useIncomeStore = create((set) => ({
  // ================= STATE =================
  incomes: [],
  // Grand total (unfiltered) transaction count — independent of whatever
  // filters/search are currently applied, so the "Showing X of Y" summary's
  // Y stays stable as the user filters.
  totalIncomeCount: 0,

  // Loading states
  isAddingIncome: false,
  isFetchingIncome: false,
  isUpdatingIncome: false,
  isDeletingIncome: false,

  // ================= ADD INCOME =================
  // Doesn't touch `incomes` locally — a newly-added item may not match the
  // page's active filters, so the caller (Income.jsx) re-fetches with the
  // current filters right after this resolves instead of splicing blindly.
  addIncome: async (data) => {
    set({ isAddingIncome: true });

    try {
      const res = await axiosInstance.post("/income/add", data);
      showGlassToast(
        res.data.message || "Income added successfully",
        "success"
      );
    } catch (error) {
      showGlassToast(
        error.response?.data?.message ||
          "Failed to add income",
        "error"
      );
    } finally {
      set({ isAddingIncome: false });
    }
  },

  // ================= GET ALL INCOME =================
  // Accepts the filter state from useTransactionFilters — every field is
  // optional, so calling this with no args (or an empty object) still
  // fetches every income unfiltered, exactly as before this feature existed.
  getAllIncome: async (filters) => {
    set({ isFetchingIncome: true });

    try {
      const res = await axiosInstance.get("/income/get", { params: buildIncomeParams(filters) });
      set({ incomes: res.data });
    } catch (error) {
      showGlassToast(
        error.response?.data?.message ||
          "Failed to fetch income",
        "error"
      );
    } finally {
      set({ isFetchingIncome: false });
    }
  },

  // ================= INCOME COUNT (unfiltered) =================
  fetchIncomeCount: async () => {
    try {
      const res = await axiosInstance.get("/income/count");
      set({ totalIncomeCount: res.data.count });
    } catch {
      // Non-critical — the filter summary just won't show a total until
      // the next successful fetch. No toast: this call is silent by design.
    }
  },

  // ================= UPDATE INCOME =================
  // Doesn't touch `incomes` locally — see addIncome's comment above.
  updateIncome: async (incomeId, data) => {
    set({ isUpdatingIncome: true });

    try {
      const res = await axiosInstance.put(`/income/${incomeId}`, data);
      showGlassToast("Income updated successfully", "success");
      return res.data;
    } catch (error) {
      showGlassToast(
        error.response?.data?.message ||
          "Failed to update income",
        "error"
      );
      throw error;
    } finally {
      set({ isUpdatingIncome: false });
    }
  },

  // ================= DELETE INCOME =================
  // Doesn't touch `incomes` locally — see addIncome's comment above.
  deleteIncome: async (incomeId) => {
    set({ isDeletingIncome: true });

    try {
      await axiosInstance.delete(`/income/${incomeId}`);
      showGlassToast(
        "Income deleted successfully",
        "success"
      );
    } catch (error) {
      showGlassToast(
        error.response?.data?.message ||
          "Failed to delete income",
        "error"
      );
    } finally {
      set({ isDeletingIncome: false });
    }
  },

  // ================= FETCH INCOME FOR QUICK EXPORT =================
  // Deliberately doesn't touch `incomes` or show its own toast — the PDF
  // export flow (components/Export) owns its own loading state and needs
  // to show one specific error message, not this store's generic one.
  fetchIncomeForExport: async (params) => {
    const res = await axiosInstance.get("/income/get", { params });
    return res.data;
  },

}));