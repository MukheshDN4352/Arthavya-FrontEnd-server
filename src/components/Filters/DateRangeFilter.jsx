import React from "react";
import { parse, isValid } from "date-fns";
import DatePickerField from "../Inputs/DatePickerField";

// A themed Start/End date pair — same DatePickerField every other form in
// the app already uses. End Date can't be moved before whatever Start Date
// is currently set, same disabledMatcher convention as BillTemplateForm/
// ExportFiltersModal.
const DateRangeFilter = ({ startDate, endDate, onRangeChange, className }) => {
  const parsedStart = startDate ? parse(startDate, "dd-MM-yyyy", new Date()) : null;
  const startIsValid = parsedStart && isValid(parsedStart);

  return (
    <div className={className}>
      <div className="flex-1 min-w-[210px]">
        <DatePickerField
          label="Start Date"
          inline
          value={startDate}
          onChange={(value) => onRangeChange({ startDate: value })}
          allowClear
          disabledMatcher={{ after: new Date() }}
        />
      </div>
      <div className="flex-1 min-w-[210px]">
        <DatePickerField
          label="End Date"
          inline
          value={endDate}
          onChange={(value) => onRangeChange({ endDate: value })}
          allowClear
          disabledMatcher={startIsValid ? { before: parsedStart } : { after: new Date() }}
        />
      </div>
    </div>
  );
};

export default DateRangeFilter;
