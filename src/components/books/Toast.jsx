import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { FiCheckCircle } from "react-icons/fi";
import "./toast.css";

export default function Toast({ message, open, onClose, duration = 3200 }) {
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open || !message) return undefined;
    const id = window.setTimeout(() => onClose?.(), duration);
    return () => window.clearTimeout(id);
  }, [open, message, duration, onClose]);

  useEffect(() => {
    if (!open || !rootRef.current) return undefined;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(rootRef.current, { opacity: 0, y: 12, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "back.out(1.5)" });
    });
    return () => ctx.revert();
  }, [open, message]);

  if (!open || !message) return null;

  return createPortal(
    <div className="app-toast" ref={rootRef} role="status" aria-live="polite">
      <FiCheckCircle className="app-toast__icon" aria-hidden="true" />
      <span>{message}</span>
    </div>,
    document.body
  );
}
