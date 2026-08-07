import React from "react";
import Button from "../ui/Button";

const DeleteAlert = ({
  content,
  onDelete,
  onCancel,
  isDeleting = false,
  confirmLabel = "Delete",
  confirmLabelLoading = "Deleting...",
}) => {
  return (
    <div className="space-y-6">
      <p className="text-sm text-text-secondary leading-relaxed">{content}</p>

      <div className="flex justify-end gap-3 pt-4">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>

        <Button variant="danger" onClick={onDelete} loading={isDeleting}>
          {isDeleting ? confirmLabelLoading : confirmLabel}
        </Button>
      </div>
    </div>
  );
};

export default DeleteAlert;
