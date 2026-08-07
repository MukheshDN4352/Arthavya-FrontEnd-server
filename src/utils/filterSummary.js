import moment from "moment";

// Builds the "Search: ... · Category: ... · Date: ..." chip list for
// FilterSummary — shared by the Income and Expense pages so the
// label-resolution logic (date formatting, category name lookup) only
// lives in one place instead of being duplicated per page.
export const buildActiveFilterChips = (filters, categories) => {
  const chips = [];

  if (filters.search) {
    chips.push({ key: "search", label: `Search: ${filters.search}` });
  }

  if (filters.category && filters.category !== "all") {
    const match = categories.find((c) => c._id === filters.category);
    chips.push({ key: "category", label: `Category: ${match?.name || "Unknown"}` });
  }

  if (filters.startDate || filters.endDate) {
    const start = filters.startDate ? moment(filters.startDate, "DD-MM-YYYY").format("MMM D") : "…";
    const end = filters.endDate ? moment(filters.endDate, "DD-MM-YYYY").format("MMM D, YYYY") : "…";
    chips.push({ key: "date", label: `Date: ${start} - ${end}` });
  }

  return chips;
};
