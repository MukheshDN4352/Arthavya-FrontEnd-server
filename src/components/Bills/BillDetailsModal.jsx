import React, { useState } from "react";
import moment from "moment";
import Modal from "../Modal";
import Badge from "../ui/Badge";
import AttachmentGallery from "../AttachmentGallery";
import { CategoryIcon } from "../../utils/categoryOptions";
import { REPEAT_TYPE_LABELS, STATUS_STYLES } from "../../utils/billHelpers";
import { useBillStore } from "../../store/useBillStore";

const DetailRow = ({ label, value }) => (
  <div>
    <p className="text-xs text-text-tertiary">{label}</p>
    <p className="text-sm text-text-primary mt-1">{value}</p>
  </div>
);

const BillDetailsModal = ({ instanceId, onClose }) => {
  const selectedInstanceDetails = useBillStore((state) => state.selectedInstanceDetails);
  const isFetchingDetails = useBillStore((state) => state.isFetchingDetails);
  const [galleryImages, setGalleryImages] = useState(null);

  const details = selectedInstanceDetails;
  const isOpen = Boolean(instanceId);

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title="Bill Details">
        {isFetchingDetails || !details ? (
          <p className="text-sm text-text-tertiary text-center py-8">Loading...</p>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <span
                className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                style={
                  details.category
                    ? { backgroundColor: `${details.category.color}22`, color: details.category.color }
                    : { backgroundColor: "var(--color-surface-sunken)", color: "var(--color-text-tertiary)" }
                }
              >
                <CategoryIcon name={details.category?.icon} size={19} />
              </span>
              <div className="min-w-0">
                <h4 className="text-lg font-semibold text-text-primary truncate">{details.name}</h4>
                <Badge tone={STATUS_STYLES[details.computedStatus].tone} className="mt-1">
                  {STATUS_STYLES[details.computedStatus].label}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <DetailRow label="Amount" value={`₹${details.amount}`} />
              <DetailRow label="Category" value={details.category?.name || "Uncategorized"} />
              <DetailRow label="Due Date" value={moment(details.dueDate).format("Do MMM YYYY")} />
              <DetailRow label="Repeat Type" value={REPEAT_TYPE_LABELS[details.recurrence]} />
              <DetailRow label="Created" value={moment(details.createdAt).format("Do MMM YYYY")} />
              <DetailRow
                label="Paid Date"
                value={details.paidDate ? moment(details.paidDate).format("Do MMM YYYY") : "—"}
              />
              <DetailRow
                label="Next Due Date"
                value={details.nextDueDate ? moment(details.nextDueDate).format("Do MMM YYYY") : "—"}
              />
              {details.template?.endDate && (
                <DetailRow
                  label="Series End Date"
                  value={moment(details.template.endDate).format("Do MMM YYYY")}
                />
              )}
            </div>

            {details.template?.notes && (
              <div>
                <p className="text-xs text-text-tertiary mb-1">Notes</p>
                <p className="text-sm text-text-secondary bg-surface-sunken border border-border-hairline rounded-md p-3">
                  {details.template.notes}
                </p>
              </div>
            )}

            {details.expense && (
              <div className="rounded-md bg-surface-sunken border border-border-hairline p-4">
                <p className="text-xs text-text-tertiary mb-2">Linked Expense</p>
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-text-primary truncate">{details.expense.name}</p>
                    <p className="text-xs text-text-tertiary mt-0.5">
                      ₹{details.expense.amount} ·{" "}
                      {moment(details.expense.transactionDateTime).format("Do MMM YYYY, hh:mm A")}
                    </p>
                    {details.expense.notes && (
                      <p className="text-xs text-text-tertiary mt-1">{details.expense.notes}</p>
                    )}
                  </div>
                  {details.expense.attachments?.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setGalleryImages(details.expense.attachments)}
                      className="shrink-0 text-xs text-primary hover:text-primary-hover transition-colors duration-150
                        rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                    >
                      View {details.expense.attachments.length} attachment
                      {details.expense.attachments.length === 1 ? "" : "s"}
                    </button>
                  )}
                </div>
                {/* No "Undo Settlement" action here by design — deleting
                    this linked expense from the Expense page is what
                    reverts the bill to unpaid (with its own confirmation),
                    so settlement is never undone from this read-only view. */}
                <p className="text-[11px] text-text-tertiary mt-3 pt-3 border-t border-border-hairline">
                  Deleting this expense from the Expense page will mark this bill as unsettled again.
                </p>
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

export default BillDetailsModal;
