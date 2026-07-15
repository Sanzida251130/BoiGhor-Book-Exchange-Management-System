import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { FiAlertTriangle } from "react-icons/fi";
import "./deleteConfirmModal.css";

/**
 * Intentional delete gate — blocks accidental taps and explains permanence.
 */
export default function DeleteConfirmModal({ book, open, loading, error, onConfirm, onCancel }) {
  const overlayRef = useRef(null);
  const cardRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const overlay = overlayRef.current;
    const card = cardRef.current;
    if (!overlay || !card) return undefined;

    if (prefersReduced) {
      gsap.set([overlay, card], { clearProps: "all" });
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: "power2.out" });
      gsap.fromTo(
        card,
        { opacity: 0, scale: 0.92, y: 16 },
        { opacity: 1, scale: 1, y: 0, duration: 0.38, ease: "back.out(1.4)" }
      );
    });

    return () => ctx.revert();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, loading, onCancel]);

  if (!open || !book) return null;

  const title = book.title || "this book";

  return createPortal(
    <div
      className="delete-modal"
      role="presentation"
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current && !loading) onCancel();
      }}
    >
      <div
        className="delete-modal__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        ref={cardRef}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="delete-modal__icon-wrap" aria-hidden="true">
          <FiAlertTriangle className="delete-modal__icon" />
        </div>
        <h2 id="delete-modal-title" className="delete-modal__title">
          Delete listing?
        </h2>
        <p className="delete-modal__text">
          Are you sure you want to delete <strong>{title}</strong>? This action cannot be undone and will remove the
          listing from BoiGhor permanently.
        </p>
        {error ? (
          <p className="delete-modal__error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="delete-modal__actions">
          <button type="button" className="delete-modal__btn delete-modal__btn--cancel" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button type="button" className="delete-modal__btn delete-modal__btn--delete" onClick={onConfirm} disabled={loading}>
            {loading ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
