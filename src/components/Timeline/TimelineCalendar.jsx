import React from "react";
import TimelineMonthHeader from "./TimelineMonthHeader";
import CalendarDay from "./CalendarDay";
import Card from "../ui/Card";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const toDateStr = (year, month, day) =>
  `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

// Pure calendar browsing — clicking a day hands the caller a "YYYY-MM-DD"
// string so it can navigate to that day's dedicated page. No local
// "selected day" concept anymore since selection now lives in the URL.
const TimelineCalendar = ({
  year,
  month, // 1-12
  monthDays,
  onSelectDay,
  onPrevMonth,
  onNextMonth,
  isLoading,
}) => {
  const firstOfMonth = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  const startWeekday = firstOfMonth.getDay();

  const today = new Date();
  const isCurrentMonth =
    today.getFullYear() === year && today.getMonth() + 1 === month;
  const todayDate = isCurrentMonth ? today.getDate() : null;

  const cells = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const monthLabel = firstOfMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <Card padding="lg" className="relative w-full">
      <TimelineMonthHeader
        monthLabel={monthLabel}
        onPrevMonth={onPrevMonth}
        onNextMonth={onNextMonth}
      />

      {/* Weekday labels */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center mb-2">
        {WEEKDAYS.map((d) => (
          <div
            key={d}
            className="text-[10px] sm:text-xs text-text-tertiary font-medium py-1"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div
        className={`grid grid-cols-7 gap-1.5 sm:gap-2 transition-opacity duration-200 ${
          isLoading ? "opacity-50" : ""
        }`}
      >
        {cells.map((day, idx) => {
          if (!day) return <div key={`empty_${idx}`} />;

          const totals = monthDays[day] || {};

          return (
            <CalendarDay
              key={day}
              day={day}
              income={totals.income || 0}
              expense={totals.expense || 0}
              isToday={day === todayDate}
              dateStr={toDateStr(year, month, day)}
              onSelectDay={onSelectDay}
            />
          );
        })}
      </div>
    </Card>
  );
};

export default TimelineCalendar;
