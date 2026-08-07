import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import showGlassToast from "../components/layouts/Notification";

// Budget status/progress is date-derived (like Bills), so — same convention
// as useBillStore — active/history lists are refetched on mount rather than
// cached, and are kept as two separate arrays mirroring the Active/History
// tabs on the page.
export const useBudgetCycleStore = create((set, get) => ({
  // ================= STATE =================
  activeBudgetCycles: [],
  historyBudgetCycles: [],
  selectedBudgetCycle: null,

  // Loading states
  isCreatingBudgetCycle: false,
  isFetchingActive: false,
  isFetchingHistory: false,
  isFetchingSingleBudgetCycle: false,
  isDeletingBudgetCycle: false,
  isDownloadingBudgetCycle: false,

  // Custom Budget creation flow — a Monthly Budget's live allocation
  // summary (limit, reserved bills, existing Custom Budgets, what's left
  // to allocate) and the "Budget Tag" picker's list.
  budgetAllocation: null,
  isFetchingAllocation: false,
  budgetTags: [],
  isFetchingBudgetTags: false,
  suggestedBudget: null,
  isFetchingSuggestedBudget: false,

  // ================= CREATE BUDGET CYCLE =================
  createBudgetCycle: async (data) => {
    set({ isCreatingBudgetCycle: true });

    try {
      const res = await axiosInstance.post("/budgetCycle/create", data);

      showGlassToast("Budget created successfully", "success");
      await get().fetchActiveBudgetCycles();

      return res.data;
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to create budget",
        "error"
      );
    } finally {
      set({ isCreatingBudgetCycle: false });
    }
  },

  // ================= GET ACTIVE / HISTORY BUDGET CYCLES =================
  fetchActiveBudgetCycles: async () => {
    set({ isFetchingActive: true });

    try {
      const res = await axiosInstance.get("/budgetCycle/getAll", {
        params: { scope: "active" },
      });
      set({ activeBudgetCycles: res.data });
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to load active budgets",
        "error"
      );
    } finally {
      set({ isFetchingActive: false });
    }
  },

  fetchBudgetHistory: async () => {
    set({ isFetchingHistory: true });

    try {
      const res = await axiosInstance.get("/budgetCycle/getAll", {
        params: { scope: "history" },
      });
      set({ historyBudgetCycles: res.data });
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to load budget history",
        "error"
      );
    } finally {
      set({ isFetchingHistory: false });
    }
  },

  // ================= GET SINGLE BUDGET CYCLE =================
  getBudgetCycleById: async (id) => {
    set({ isFetchingSingleBudgetCycle: true });

    try {
      const res = await axiosInstance.get(`/budgetCycle/get/${id}`);
      set({ selectedBudgetCycle: res.data });
      return res.data;
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to load budget",
        "error"
      );
    } finally {
      set({ isFetchingSingleBudgetCycle: false });
    }
  },

  // ================= DELETE BUDGET CYCLE =================
  deleteBudgetCycle: async (id) => {
    set({ isDeletingBudgetCycle: true });

    try {
      await axiosInstance.delete(`/budgetCycle/${id}`);

      set({
        activeBudgetCycles: get().activeBudgetCycles.filter((c) => c._id !== id),
        historyBudgetCycles: get().historyBudgetCycles.filter((c) => c._id !== id),
        selectedBudgetCycle:
          get().selectedBudgetCycle?.budgetCycle?._id === id
            ? null
            : get().selectedBudgetCycle,
      });

      showGlassToast("Budget deleted successfully", "success");
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to delete budget",
        "error"
      );
    } finally {
      set({ isDeletingBudgetCycle: false });
    }
  },

  // ================= DOWNLOAD BUDGET CYCLE =================
  downloadBudgetCycle: async (id) => {
    set({ isDownloadingBudgetCycle: true });

    try {
      const res = await axiosInstance.get(`/budgetCycle/download/${id}`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `budget-cycle-${id}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      showGlassToast("Budget downloaded successfully", "success");
    } catch (error) {
      showGlassToast(error.response?.data?.message || "Download failed", "error");
    } finally {
      set({ isDownloadingBudgetCycle: false });
    }
  },

  // ================= CLEAR SELECTED =================
  clearSelectedBudgetCycle: () => {
    set({ selectedBudgetCycle: null });
  },

  // ================= ALLOCATION SUMMARY (Custom Budget creation) =================
  fetchBudgetAllocation: async (monthlyBudgetId) => {
    set({ isFetchingAllocation: true });
    try {
      const res = await axiosInstance.get(`/budgetCycle/${monthlyBudgetId}/allocation`);
      set({ budgetAllocation: res.data });
      return res.data;
    } catch (error) {
      showGlassToast(error.response?.data?.message || "Failed to load allocation summary", "error");
      set({ budgetAllocation: null });
      return null;
    } finally {
      set({ isFetchingAllocation: false });
    }
  },

  clearBudgetAllocation: () => set({ budgetAllocation: null }),

  // ================= BUDGET TAGS (Expense form picker) =================
  // Eligibility is driven entirely by the expense's own date (never
  // today's date) — expenseDate is required, an ISO string. Returns the
  // fetched list so callers can synchronously check "is my currently
  // selected tag still in this list" right after the fetch resolves,
  // without a second reactive effect racing the store update.
  fetchBudgetTags: async (expenseDate) => {
    set({ isFetchingBudgetTags: true });
    try {
      const res = await axiosInstance.get("/budgetCycle/tags", { params: { expenseDate } });
      set({ budgetTags: res.data });
      return res.data;
    } catch (error) {
      showGlassToast(error.response?.data?.message || "Failed to load budget tags", "error");
      set({ budgetTags: [] });
      return [];
    } finally {
      set({ isFetchingBudgetTags: false });
    }
  },

  clearBudgetTags: () => set({ budgetTags: [] }),

  // ================= SUGGESTED BUDGET (historical average) =================
  fetchSuggestedBudget: async (purpose) => {
    set({ isFetchingSuggestedBudget: true });
    try {
      const res = await axiosInstance.get("/budgetCycle/suggested-budget", { params: { purpose } });
      set({ suggestedBudget: res.data });
      return res.data;
    } catch {
      // Non-critical — the suggestion section just stays hidden.
      set({ suggestedBudget: null });
      return null;
    } finally {
      set({ isFetchingSuggestedBudget: false });
    }
  },

  clearSuggestedBudget: () => set({ suggestedBudget: null }),
}));
