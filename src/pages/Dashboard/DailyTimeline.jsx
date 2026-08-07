import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { addDays, subDays, format, parse, isValid } from "date-fns";
import Dashboardlayout from "../../components/layouts/DashboardLayout";
import DailyTimelineHeader from "../../components/Timeline/DailyTimelineHeader";
import TimelineList from "../../components/Timeline/TimelineList";
import TransactionDetails from "../../components/Timeline/TransactionDetails";
import AttachmentGallery from "../../components/AttachmentGallery";
import { useTimelineStore } from "../../store/useTimelineStore";
import { getTimeOfDayBucket } from "../../utils/timelineHelpers";

const DATE_PARAM_FORMAT = "yyyy-MM-dd";

// Page 2 — everything about one day. The URL param IS the selected day.
// This outer component only validates the param and redirects if it's
// malformed; the actual content is keyed by `date` below so that switching
// days (Prev/Next Day, or a fresh navigation) remounts fresh state instead
// of needing an effect to reset filters/selection on every param change.
const DailyTimeline = () => {
  const { date } = useParams();
  const navigate = useNavigate();

  const parsedDate = date ? parse(date, DATE_PARAM_FORMAT, new Date()) : null;
  const isValidDate = Boolean(parsedDate) && isValid(parsedDate);

  useEffect(() => {
    if (!isValidDate) {
      navigate("/timeline", { replace: true });
    }
  }, [isValidDate, navigate]);

  if (!isValidDate) return null;

  return <DailyTimelineContent key={date} date={date} parsedDate={parsedDate} />;
};

const DailyTimelineContent = ({ date, parsedDate }) => {
  const navigate = useNavigate();

  const dayTransactions = useTimelineStore((state) => state.dayTransactions);
  const daySummary = useTimelineStore((state) => state.daySummary);
  const isFetchingDay = useTimelineStore((state) => state.isFetchingDay);
  const fetchDayTimeline = useTimelineStore((state) => state.fetchDayTimeline);

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("all");

  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [galleryImages, setGalleryImages] = useState(null);

  useEffect(() => {
    fetchDayTimeline(date);
  }, [date, fetchDayTimeline]);

  const categories = useMemo(() => {
    const map = new Map();
    dayTransactions.forEach((t) => {
      if (t.category?._id) map.set(t.category._id, { id: t.category._id, name: t.category.name });
    });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [dayTransactions]);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return dayTransactions.filter((txn) => {
      const categoryName = txn.category?.name || "";

      if (typeFilter !== "all" && txn.type !== typeFilter) return false;
      if (categoryFilter !== "all" && txn.category?._id !== categoryFilter) return false;
      if (
        timeFilter !== "all" &&
        getTimeOfDayBucket(txn.transactionDateTime) !== timeFilter
      )
        return false;

      if (query) {
        const haystack = `${txn.name || ""} ${categoryName} ${txn.notes || ""}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [dayTransactions, searchQuery, typeFilter, categoryFilter, timeFilter]);

  const goToDay = (targetDate) => {
    navigate(`/timeline/${format(targetDate, DATE_PARAM_FORMAT)}`);
  };

  return (
    <Dashboardlayout activeMenu="Financial Timeline">
      <div className="my-5 mx-auto space-y-6">
        <DailyTimelineHeader
          date={parsedDate}
          summary={daySummary}
          onBack={() => navigate("/timeline")}
          onPrevDay={() => goToDay(subDays(parsedDate, 1))}
          onNextDay={() => goToDay(addDays(parsedDate, 1))}
        />

        <TimelineList
          transactions={filteredTransactions}
          isLoading={isFetchingDay}
          onSelectTransaction={setSelectedTransaction}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          typeFilter={typeFilter}
          onTypeFilterChange={setTypeFilter}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          categories={categories}
          timeFilter={timeFilter}
          onTimeFilterChange={setTimeFilter}
          hasAnyTransactionsForDay={dayTransactions.length > 0}
        />

        <TransactionDetails
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
          onViewAttachments={setGalleryImages}
        />

        {galleryImages && (
          <AttachmentGallery
            key={galleryImages[0]?.publicId || galleryImages[0]?.url}
            images={galleryImages}
            onClose={() => setGalleryImages(null)}
          />
        )}
      </div>
    </Dashboardlayout>
  );
};

export default DailyTimeline;
