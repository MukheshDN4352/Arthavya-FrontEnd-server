import React, { useState } from "react";
import moment from "moment";
import Modal from "../Modal";
import Badge from "../ui/Badge";
import AttachmentGallery from "../AttachmentGallery";
import { CategoryIcon } from "../../utils/categoryOptions";
import { EMERGENCY_TYPE_LABELS, EmergencyTypeIcon } from "../../utils/emergencyHelpers";
import { formatCurrency } from "../../utils/budgetHelpers";

const DetailRow = ({ label, value }) => (
  <div>
    <p className="text-xs text-text-tertiary">{label}</p>
    <p className="text-sm text-text-primary mt-1">{value}</p>
  </div>
);

// Same Modal + DetailRow shape as Bills' BillDetailsModal, but reads
// straight off the already-fetched list item passed in via `expense` —
// the Expense list already has every field this needs (including the
// Emergency ones), so this never fires its own API call.
const ExpenseDetailsModal = ({ expense, onClose }) => {
  const [galleryImages, setGalleryImages] = useState(null);

  return (
    <>
      <Modal isOpen={Boolean(expense)} onClose={onClose} title="Expense Details">
        {expense && (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                  style={
                    expense.category
                      ? { backgroundColor: `${expense.category.color}22`, color: expense.category.color }
                      : { backgroundColor: "var(--color-surface-sunken)", color: "var(--color-text-tertiary)" }
                  }
                >
                  <CategoryIcon name={expense.category?.icon} size={19} />
                </span>
                <div className="min-w-0">
                  <h4 className="text-lg font-semibold text-text-primary truncate">{expense.name}</h4>
                  <p className="text-xs text-text-tertiary mt-0.5">{expense.category?.name || "Uncategorized"}</p>
                </div>
              </div>
              {expense.isEmergency && (
                <Badge tone="danger" className="shrink-0">
                  Emergency
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <DetailRow label="Amount" value={formatCurrency(expense.amount)} />
              <DetailRow label="Date" value={moment(expense.transactionDateTime).format("Do MMM YYYY, hh:mm A")} />
              {expense.budgetTagId?.name && <DetailRow label="Budget Tag" value={expense.budgetTagId.name} />}
              {expense.billInstanceID && <DetailRow label="Source" value="Settled from Bills & Dues" />}
            </div>

            {expense.notes && (
              <div>
                <p className="text-xs text-text-tertiary mb-1">Notes</p>
                <p className="text-sm text-text-secondary bg-surface-sunken border border-border-hairline rounded-md p-3">
                  {expense.notes}
                </p>
              </div>
            )}

            {expense.attachments?.length > 0 && (
              <button
                type="button"
                onClick={() => setGalleryImages(expense.attachments)}
                className="text-sm text-primary hover:text-primary-hover transition-colors duration-150
                  rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                View {expense.attachments.length} attachment{expense.attachments.length === 1 ? "" : "s"}
              </button>
            )}

            {/* Emergency Budget Override — its own record, kept visually
                separate from the plain expense details above it. */}
            {expense.isEmergency && (
              <div className="rounded-md bg-danger-subtle border border-danger-subtle-border p-4 space-y-4">
                <div className="flex items-center gap-2">
                  <EmergencyTypeIcon type={expense.emergencyType} size={16} className="text-danger" aria-hidden="true" />
                  <p className="text-sm font-semibold text-danger">
                    {EMERGENCY_TYPE_LABELS[expense.emergencyType] || "Emergency Override"}
                  </p>
                </div>

                <DetailRow label="Over Budget By" value={formatCurrency(expense.overBudgetAmount)} />

                <div>
                  <p className="text-xs text-text-tertiary mb-1">Reason</p>
                  <p className="text-sm text-text-primary">{expense.emergencyReason}</p>
                </div>

                {expense.emergencyProofImages?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setGalleryImages(expense.emergencyProofImages)}
                    className="text-sm text-danger hover:text-danger-hover transition-colors duration-150
                      rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                  >
                    View {expense.emergencyProofImages.length} proof image{expense.emergencyProofImages.length === 1 ? "" : "s"}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {galleryImages && (
        <AttachmentGallery
          key={galleryImages[0]?.publicId || galleryImages[0]?.url}
          images={galleryImages}
          onClose={() => setGalleryImages(null)}
        />
      )}
    </>
  );
};

export default ExpenseDetailsModal;
