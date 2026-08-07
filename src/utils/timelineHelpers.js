// Simple time-of-day bucketing shared between the Financial Timeline filter
// dropdown and the client-side filtering logic (both need the same buckets).
export const TIME_OF_DAY_OPTIONS = [
  { id: "all", label: "All Times" },
  { id: "morning", label: "Morning (12am–12pm)" },
  { id: "afternoon", label: "Afternoon (12pm–5pm)" },
  { id: "evening", label: "Evening (5pm–9pm)" },
  { id: "night", label: "Night (9pm–12am)" },
];

export const getTimeOfDayBucket = (dateTime) => {
  const hour = new Date(dateTime).getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  if (hour < 21) return "evening";
  return "night";
};
