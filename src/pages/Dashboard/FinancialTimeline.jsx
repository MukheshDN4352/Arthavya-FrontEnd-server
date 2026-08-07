import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Dashboardlayout from "../../components/layouts/DashboardLayout";
import TimelineCalendar from "../../components/Timeline/TimelineCalendar";
import { useTimelineStore } from "../../store/useTimelineStore";

// Page 1 — pure calendar browsing. Selecting a day just navigates to
// /timeline/:date (Page 2 owns everything about that day).
const FinancialTimeline = () => {
  const navigate = useNavigate();
  const monthDays = useTimelineStore((state) => state.monthDays);
  const isFetchingMonth = useTimelineStore((state) => state.isFetchingMonth);
  const fetchMonthTimeline = useTimelineStore((state) => state.fetchMonthTimeline);

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth() + 1); // 1-12

  // Load only the month currently in view — never a whole year.
  useEffect(() => {
    fetchMonthTimeline(viewYear, viewMonth);
  }, [viewYear, viewMonth, fetchMonthTimeline]);

  const handlePrevMonth = () => {
    const prev = new Date(viewYear, viewMonth - 2, 1);
    setViewYear(prev.getFullYear());
    setViewMonth(prev.getMonth() + 1);
  };

  const handleNextMonth = () => {
    const next = new Date(viewYear, viewMonth, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth() + 1);
  };

  // Stable across re-renders so the memoized CalendarDay grid doesn't
  // re-render all ~30 days just because the month finished loading.
  const handleSelectDay = useCallback(
    (dateStr) => navigate(`/timeline/${dateStr}`),
    [navigate]
  );

  return (
    <Dashboardlayout activeMenu="Financial Timeline">
      <div className="my-5 mx-auto">
        <TimelineCalendar
          year={viewYear}
          month={viewMonth}
          monthDays={monthDays}
          onSelectDay={handleSelectDay}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          isLoading={isFetchingMonth}
        />
      </div>
    </Dashboardlayout>
  );
};

export default FinancialTimeline;
