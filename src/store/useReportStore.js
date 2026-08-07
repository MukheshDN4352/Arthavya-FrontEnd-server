import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import showGlassToast from "../components/layouts/Notification";

// Reports are generated on demand and never cached across visits — each
// generation reflects the data at that exact moment (same "don't cache
// time-sensitive state" convention as useBillStore/useBudgetCycleStore).
export const useReportStore = create((set) => ({
  financialReport: null,
  budgetReport: null,

  isGeneratingFinancial: false,
  isGeneratingBudget: false,

  generateFinancialReport: async (startDate, endDate) => {
    set({ isGeneratingFinancial: true });
    try {
      const res = await axiosInstance.post("/reports/financial", { startDate, endDate });
      set({ financialReport: res.data });
      return res.data;
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to generate financial report",
        "error"
      );
      return null;
    } finally {
      set({ isGeneratingFinancial: false });
    }
  },

  generateBudgetReport: async (budgetCycleId) => {
    set({ isGeneratingBudget: true });
    try {
      const res = await axiosInstance.post("/reports/budget", { budgetCycleId });
      set({ budgetReport: res.data });
      return res.data;
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to generate budget report",
        "error"
      );
      return null;
    } finally {
      set({ isGeneratingBudget: false });
    }
  },

  clearFinancialReport: () => set({ financialReport: null }),
  clearBudgetReport: () => set({ budgetReport: null }),
}));
