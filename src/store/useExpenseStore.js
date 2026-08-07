import { create } from "zustand";
import { parse } from "date-fns";
import { axiosInstance } from "../lib/axios";
import showGlassToast from "../components/layouts/Notification";

// Translates useTransactionFilters' state (raw "dd-MM-yyyy" strings, "all"
// as the no-op category) into the query params GET /expense/get actually
// expects — omitting anything at its default so a blank filter set still
// hits the endpoint bare, exactly like before this feature existed.
const buildExpenseParams = (filters = {}) => {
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

export const useExpenseStore = create((set) => ({
  // ================= STATE =================
  expenses: [],
  // Grand total (unfiltered) transaction count — independent of whatever
  // filters/search are currently applied, so the "Showing X of Y" summary's
  // Y stays stable as the user filters.
  totalExpenseCount: 0,

  // Loading states
  isAddingExpense: false,
  isFetchingExpense: false,
  isUpdatingExpense: false,
  isDeletingExpense: false,

  // ================= ADD EXPENSE =================
  // Doesn't touch `expenses` locally — a newly-added item may not match the
  // page's active filters, so the caller (Expense.jsx) re-fetches with the
  // current filters right after this resolves instead of splicing blindly.
  // Rethrows on failure (like updateExpense) so the caller can keep the Add
  // Expense modal open instead of closing it as if the save had succeeded —
  // this is also what lets AddExpenseForm distinguish a genuine failure from
  // a `budgetExceeded` rejection and show the Emergency Override dialog
  // instead of a dead-end error toast. No toast for a budgetExceeded
  // rejection specifically — the dialog IS the response to it; a toast on
  // top would be redundant.
  addExpense: async (data) => {
    set({ isAddingExpense: true });

    try {
      const res = await axiosInstance.post(
        "/expense/add",
        data
      );
      showGlassToast(
        res.data.message || "Expense added successfully",
        "success"
      );
      return res.data;
    } catch (error) {
      if (!error.response?.data?.budgetExceeded) {
        showGlassToast(
          error.response?.data?.message ||
            "Failed to add expense",
          "error"
        );
      }
      throw error;
    } finally {
      set({ isAddingExpense: false });
    }
  },

  // ================= GET ALL EXPENSE =================
  // Accepts the filter state from useTransactionFilters — every field is
  // optional, so calling this with no args (or an empty object) still
  // fetches every expense unfiltered, exactly as before this feature existed.
  getAllExpense: async (filters) => {
    set({ isFetchingExpense: true });

    try {
      const res = await axiosInstance.get(
        "/expense/get",
        { params: buildExpenseParams(filters) }
      );

      set({ expenses: res.data });
    } catch (error) {
      showGlassToast(
        error.response?.data?.message ||
          "Failed to fetch expenses",
        "error"
      );
    } finally {
      set({ isFetchingExpense: false });
    }
  },

  // ================= EXPENSE COUNT (unfiltered) =================
  fetchExpenseCount: async () => {
    try {
      const res = await axiosInstance.get("/expense/count");
      set({ totalExpenseCount: res.data.count });
    } catch {
      // Non-critical — the filter summary just won't show a total until
      // the next successful fetch. No toast: this call is silent by design.
    }
  },

  // ================= UPDATE EXPENSE =================
  // Doesn't touch `expenses` locally — see addExpense's comment above.
  updateExpense: async (expenseId, data) => {
    set({ isUpdatingExpense: true });

    try {
      const res = await axiosInstance.put(
        `/expense/${expenseId}`,
        data
      );
      showGlassToast("Expense updated successfully", "success");
      return res.data;
    } catch (error) {
      showGlassToast(
        error.response?.data?.message ||
          "Failed to update expense",
        "error"
      );
      throw error;
    } finally {
      set({ isUpdatingExpense: false });
    }
  },

  // ================= DELETE EXPENSE =================
  // Doesn't touch `expenses` locally — see addExpense's comment above.
  deleteExpense: async (expenseId) => {
    set({ isDeletingExpense: true });

    try {
      await axiosInstance.delete(
        `/expense/${expenseId}`
      );
      showGlassToast(
        "Expense deleted successfully",
        "success"
      );
    } catch (error) {
      showGlassToast(
        error.response?.data?.message ||
          "Failed to delete expense",
        "error"
      );
    } finally {
      set({ isDeletingExpense: false });
    }
  },

  // ================= FETCH EXPENSE FOR QUICK EXPORT =================
  // Deliberately doesn't touch `expenses` or show its own toast — the PDF
  // export flow (components/Export) owns its own loading state and needs
  // to show one specific error message, not this store's generic one.
  fetchExpenseForExport: async (params) => {
    const res = await axiosInstance.get("/expense/get", { params });
    return res.data;
  },

}));