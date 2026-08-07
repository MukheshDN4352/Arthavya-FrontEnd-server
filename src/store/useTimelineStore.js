import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import showGlassToast from "../components/layouts/Notification";

export const useTimelineStore = create((set) => ({
  // ================= MONTH (calendar) STATE =================
  monthYear: null,
  monthMonth: null,
  monthDays: {}, // { "<dayOfMonth>": { income, expense } }
  isFetchingMonth: false,

  // ================= DAY (timeline) STATE =================
  selectedDate: null, // "YYYY-MM-DD"
  dayTransactions: [],
  daySummary: null, // { totalIncome, totalExpense, netSavings, transactionCount }
  isFetchingDay: false,

  // ================= FETCH MONTH TOTALS =================
  // Only ever loads the requested month — never a full year — to keep the
  // calendar view cheap.
  fetchMonthTimeline: async (year, month) => {
    set({ isFetchingMonth: true });
    try {
      const res = await axiosInstance.get("/timeline/month", {
        params: { year, month },
      });
      set({
        monthYear: year,
        monthMonth: month,
        monthDays: res.data.days || {},
      });
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to load the calendar",
        "error"
      );
      set({ monthDays: {} });
    } finally {
      set({ isFetchingMonth: false });
    }
  },

  // ================= FETCH DAY TRANSACTIONS =================
  fetchDayTimeline: async (dateStr) => {
    set({ isFetchingDay: true, selectedDate: dateStr });
    try {
      const res = await axiosInstance.get("/timeline/day", {
        params: { date: dateStr },
      });
      set({
        dayTransactions: res.data.transactions || [],
        daySummary: res.data.summary || null,
      });
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to load this day",
        "error"
      );
      set({ dayTransactions: [], daySummary: null });
    } finally {
      set({ isFetchingDay: false });
    }
  },

  clearSelectedDay: () =>
    set({ selectedDate: null, dayTransactions: [], daySummary: null }),
}));
