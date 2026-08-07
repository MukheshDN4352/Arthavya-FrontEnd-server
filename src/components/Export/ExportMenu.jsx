import React, { useState } from "react";
import { LuFileText } from "react-icons/lu";
import Button from "../ui/Button";
import ExportFiltersModal from "./ExportFiltersModal";

// Excel export has been removed entirely (frontend and backend) — this is
// now a single action straight into the PDF filters modal, not a dropdown
// menu with a choice of format.
const ExportMenu = ({ type, hasRecords = true }) => {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  return (
    <>
      <Button
        variant="secondary"
        size="md"
        icon={<LuFileText size={16} aria-hidden="true" />}
        onClick={() => setIsFiltersOpen(true)}
        disabled={!hasRecords}
        title={hasRecords ? undefined : "No records available."}
      >
        Export PDF
      </Button>

      <ExportFiltersModal type={type} isOpen={isFiltersOpen} onClose={() => setIsFiltersOpen(false)} />
    </>
  );
};

export default ExportMenu;
