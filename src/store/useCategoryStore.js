import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import showGlassToast from "../components/layouts/Notification";

// Categories rarely change and are needed by many independent pages
// (Expense, Income, Timeline, the Categories page itself). This store loads
// the full list — including archived, so the management page can show them —
// exactly once per session and every page just reads from it, instead of
// each page firing its own GET /categories request.
export const useCategoryStore = create((set, get) => ({
  categories: [],
  hasFetchedCategories: false,
  isFetchingCategories: false,

  isCreatingCategory: false,
  isUpdatingCategory: false,
  isDeletingCategory: false,

  fetchCategories: async (force = false) => {
    if (get().hasFetchedCategories && !force) return;

    set({ isFetchingCategories: true });
    try {
      const res = await axiosInstance.get("/categories", {
        params: { includeArchived: true },
      });
      set({ categories: res.data, hasFetchedCategories: true });
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to load categories",
        "error"
      );
    } finally {
      set({ isFetchingCategories: false });
    }
  },

  createCategory: async (data) => {
    set({ isCreatingCategory: true });
    try {
      const res = await axiosInstance.post("/categories", data);
      set({ categories: [...get().categories, res.data] });
      showGlassToast("Category created successfully", "success");
      return res.data;
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to create category",
        "error"
      );
      throw error;
    } finally {
      set({ isCreatingCategory: false });
    }
  },

  updateCategory: async (id, data) => {
    set({ isUpdatingCategory: true });
    try {
      const res = await axiosInstance.patch(`/categories/${id}`, data);
      set({
        categories: get().categories.map((c) => (c._id === id ? res.data : c)),
      });
      showGlassToast("Category updated successfully", "success");
      return res.data;
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to update category",
        "error"
      );
      throw error;
    } finally {
      set({ isUpdatingCategory: false });
    }
  },

  // Hard delete — blocked server-side (400) if the category is still
  // referenced by any expense, income, bill, or budget. Default categories
  // 404 (the backend's ownership-scoped query never matches one).
  deleteCategory: async (id) => {
    set({ isDeletingCategory: true });
    try {
      await axiosInstance.delete(`/categories/${id}`);
      set({ categories: get().categories.filter((c) => c._id !== id) });
      showGlassToast("Category deleted successfully", "success");
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to delete category",
        "error"
      );
      throw error;
    } finally {
      set({ isDeletingCategory: false });
    }
  },
}));
