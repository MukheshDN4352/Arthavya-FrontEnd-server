import React from "react";
import Card from "../ui/Card";

const TONE_CLASSES = {
  primary: "bg-primary-subtle text-primary",
  success: "bg-success-subtle text-success",
  danger: "bg-danger-subtle text-danger",
};

// tone: "primary" | "success" | "danger" — replaces the old raw
// `color="bg-indigo-500"` className prop with a semantic token choice, kept
// consistent with Badge's tone system.
const InfoCard = ({ icon, label, value, tone = "primary" }) => {
  return (
    // Not `interactive` — this card isn't clickable, just a stat display,
    // so it gets a shadow-only hover lift rather than a cursor-pointer
    // affordance implying it can be clicked.
    <Card className="flex items-center gap-5 transition-shadow duration-200 hover:shadow-2">
      <div className={`w-14 h-14 flex items-center justify-center rounded-md shrink-0 ${TONE_CLASSES[tone]}`}>
        <div className="text-xl">{icon}</div>
      </div>

      <div>
        <p className="text-sm text-text-secondary mb-1 tracking-wide">{label}</p>
        <h3 className="text-2xl font-semibold text-text-primary tracking-tight">${value}</h3>
      </div>
    </Card>
  );
};

export default InfoCard;
