import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { submitReport } from "../admin/services/reportService.js";

const REASONS = [
  { value: "fake_book", label: "Fake book" },
  { value: "spam", label: "Spam" },
  { value: "abusive_user", label: "Abusive user" },
  { value: "inappropriate_content", label: "Inappropriate content" },
  { value: "other", label: "Other" },
];

/**
 * User-facing report control — flags content for admin review without exposing private chats.
 */
export default function ReportContentButton({ targetType, targetId, label = "Report" }) {
  const { token, isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("spam");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState("");

  if (!isAuthenticated) return null;

  const submit = async (e) => {
    e.preventDefault();
    setStatus("");
    try {
      await submitReport(token, { targetType, targetId, reason, details });
      setStatus("Report submitted. Thank you.");
      setOpen(false);
    } catch (err) {
      setStatus(err.message);
    }
  };

  return (
    <div className="report-content">
      <button type="button" className="cta-btn" onClick={() => setOpen((v) => !v)}>
        {label}
      </button>
      {open && (
        <form onSubmit={submit} style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <select value={reason} onChange={(e) => setReason(e.target.value)}>
            {REASONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
          <textarea
            placeholder="Optional details"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={3}
          />
          <button type="submit" className="cta-btn">
            Submit report
          </button>
        </form>
      )}
      {status && <p style={{ fontSize: "0.85rem", marginTop: "0.5rem" }}>{status}</p>}
    </div>
  );
}
