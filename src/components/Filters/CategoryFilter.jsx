import React, { useEffect, useMemo } from "react";
import Select from "../ui/Select";
import { useCategoryStore } from "../../store/useCategoryStore";

// Populated from the user's own categories (already fetched/cached
// app-wide by useCategoryStore) rather than re-derived from whatever
// transactions happen to be loaded right now — that would make the
// dropdown's own options shrink as filters are applied, which is the one
// thing a filter control can never do to itself.
const CategoryFilter = ({ type, value, onChange, label, className }) => {
  const categories = useCategoryStore((state) => state.categories);
  const fetchCategories = useCategoryStore((state) => state.fetchCategories);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const options = useMemo(
    () => [
      { id: "all", label: "All Categories" },
      ...categories
        .filter((c) => c.type === type && !c.isArchived)
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((c) => ({ id: c._id, label: c.name })),
    ],
    [categories, type]
  );

  return <Select label={label} value={value} onChange={onChange} options={options} className={className} />;
};

export default CategoryFilter;
