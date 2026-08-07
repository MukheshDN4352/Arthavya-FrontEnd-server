import React, { useState } from "react";
import moment from "moment";
import Modal from "../Modal";
import Button from "../ui/Button";
import Textarea from "../ui/Textarea";
import ImageUploader from "../Inputs/ImageUploader";
import { CategoryIcon } from "../../utils/categoryOptions";
import { useBillStore } from "../../store/useBillStore";

// The Settle Bill workflow: Title/Amount/Category/Date/Time are all
// auto-populated from the bill and locked — the user only adds notes and
// a mandatory attachment, then this creates the linked Expense.
const SettleBillModal = ({ instance, onClose }) => {
  const settleBill = useBillStore((state) => state.settleBill);
  const isSettling = useBillStore((state) => state.isSettling);
  const [notes, setNotes] = useState("");
  const [images, setImages] = useState([]);
  const [attachmentError, setAttachmentError] = useState("");

  const handleClose = () => {
    setNotes("");
    setImages([]);
    setAttachmentError("");
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (images.length === 0) {
      setAttachmentError("At least one attachment is required to settle a bill");
      return;
    }
    setAttachmentError("");

    try {
      await settleBill(instance._id, {
        notes,
        attachments: images.map((img) => img.base64),
      });
      handleClose();
    } catch {
      // failure toast already shown by the store
    }
  };

  return (
    <Modal isOpen={Boolean(instance)} onClose={handleClose} title="Settle Bill">
      {instance && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <p className="text-sm text-text-secondary">
            This creates an expense for this bill automatically. You only need to add notes and
            upload proof of payment.
          </p>

          {/* Locked, auto-filled fields */}
          <div className="rounded-md bg-surface-sunken border border-border-hairline p-4 space-y-3">
            <div className="flex items-center gap-3">
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                style={
                  instance.category
                    ? { backgroundColor: `${instance.category.color}22`, color: instance.category.color }
                    : { backgroundColor: "var(--color-surface-elevated)", color: "var(--color-text-tertiary)" }
                }
              >
                <CategoryIcon name={instance.category?.icon} size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-sm text-text-primary font-medium truncate">{instance.name}</p>
                <p className="text-xs text-text-tertiary">{instance.category?.name || "Uncategorized"}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs pt-3 border-t border-border-hairline">
              <div>
                <p className="text-text-tertiary">Amount</p>
                <p className="text-text-primary font-semibold mt-0.5">₹{instance.amount}</p>
              </div>
              <div>
                <p className="text-text-tertiary">Date</p>
                <p className="text-text-primary mt-0.5">{moment().format("Do MMM YYYY")}</p>
              </div>
              <div>
                <p className="text-text-tertiary">Time</p>
                <p className="text-text-primary mt-0.5">{moment().format("hh:mm A")}</p>
              </div>
            </div>
          </div>

          {/* Notes */}
          <Textarea
            label="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any additional details..."
            rows={2}
          />

          {/* Attachment — mandatory */}
          <div>
            <ImageUploader
              images={images}
              onChange={setImages}
              label="Receipt / Proof of Payment *"
            />
            <p className="text-[11px] text-text-tertiary mt-1.5">
              Required — e.g. bill PDF screenshot, payment receipt, or invoice.
            </p>
            {attachmentError && <p className="text-danger text-xs mt-2">{attachmentError}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" variant="success" loading={isSettling}>
              {isSettling ? "Saving..." : "Save Expense"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default SettleBillModal;
