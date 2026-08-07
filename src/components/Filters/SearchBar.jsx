import React from "react";
import { LuSearch, LuX } from "react-icons/lu";
import Input from "../ui/Input";

// Dumb/controlled — debouncing lives in useTransactionFilters, this just
// reports every keystroke immediately so the box itself feels responsive.
const SearchBar = ({ value, onChange, placeholder = "Search by name, notes, category or amount...", className }) => (
  <Input
    type="text"
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    aria-label="Search transactions"
    leadingIcon={<LuSearch size={16} aria-hidden="true" />}
    trailingIcon={
      value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="text-text-tertiary hover:text-text-primary transition-colors duration-150"
        >
          <LuX size={14} aria-hidden="true" />
        </button>
      ) : undefined
    }
    className={className}
  />
);

export default SearchBar;
