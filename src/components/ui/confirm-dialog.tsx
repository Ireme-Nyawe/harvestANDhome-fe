"use client";

import { Button } from "@/components/ui/button";

export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Confirm",
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="dashboard-modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onCancel();
    }}>
      <section className="dashboard-modal confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-message">
        <div className="dashboard-modal-heading">
          <div><p className="eyebrow">Please confirm</p><h2 id="confirm-dialog-title">{title}</h2></div>
          <button type="button" className="dashboard-modal-close" onClick={onCancel} aria-label="Close confirmation">×</button>
        </div>
        <p className="confirm-dialog-message" id="confirm-dialog-message">{message}</p>
        <div className="dashboard-modal-actions">
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
          <Button type="button" className="button-danger" onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </section>
    </div>
  );
}
