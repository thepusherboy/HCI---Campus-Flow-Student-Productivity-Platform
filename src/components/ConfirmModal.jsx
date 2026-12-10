import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import useAutoFocus from "../hooks/useAutoFocus";

// Reusable confirmation dialog, used before every delete.
// createPortal renders it directly inside <body>, outside the page layout.
export default function ConfirmModal({ open, title, message, confirmText = "Delete", onConfirm, onCancel }) {
  // useRef (inside useAutoFocus): focus Cancel when the modal opens,
  // so pressing Enter by mistake does not delete anything
  const cancelRef = useAutoFocus(open);
  const [confirming, setConfirming] = useState(false);

  // Run the delete once only, even if the button is clicked twice
  async function handleConfirm() {
    if (confirming) return;
    setConfirming(true);
    try {
      await onConfirm();
    } finally {
      setConfirming(false);
    }
  }

  // Close the modal with the Escape key
  useEffect(() => {
    if (!open || confirming) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") onCancel();
    }

    document.addEventListener("keydown", handleKeyDown);
    // Cleanup: remove the listener when the modal closes
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, confirming, onCancel]);

  if (!open) return null;

  return createPortal(
    <div className="modal-overlay" onClick={confirming ? undefined : onCancel}>
      {/* stopPropagation: clicking inside the box does not close it */}
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="modal-title">{title}</h2>
        <p>{message}</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" ref={cancelRef} onClick={onCancel} disabled={confirming}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={handleConfirm} disabled={confirming}>
            {confirming ? "Deleting..." : confirmText}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
