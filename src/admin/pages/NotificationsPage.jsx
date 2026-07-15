import { useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import * as adminApi from "../services/adminService.js";

export default function NotificationsPage() {
  const { token } = useAuth();
  const [type, setType] = useState("PLATFORM_ANNOUNCEMENT");
  const [message, setMessage] = useState("");
  const [userType, setUserType] = useState("");
  const [feedback, setFeedback] = useState({ kind: "", text: "" });
  const [sending, setSending] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!token) {
      setFeedback({ kind: "error", text: "Not authenticated — please log in again." });
      return;
    }

    setSending(true);
    setFeedback({ kind: "", text: "" });
    try {
      const res = await adminApi.sendAnnouncement(token, {
        type,
        message,
        userType: userType || undefined,
      });
      const sent = res.sent ?? 0;
      if (sent === 0) {
        setFeedback({
          kind: "error",
          text: res.message || "No users received this announcement. Check that active users exist.",
        });
      } else {
        setFeedback({
          kind: "success",
          text: res.message || `Notification sent to ${sent} user${sent === 1 ? "" : "s"}.`,
        });
        setMessage("");
      }
    } catch (err) {
      setFeedback({ kind: "error", text: err.message || "Failed to send announcement" });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <p className="admin-privacy-note">
        Platform announcements appear in user notification inboxes — not in private chats.
      </p>
      <section className="admin-panel">
        <h3>Send announcement</h3>
        {feedback.text ? (
          <p
            className={`admin-alert admin-alert--${feedback.kind}`}
            role={feedback.kind === "error" ? "alert" : "status"}
          >
            {feedback.text}
          </p>
        ) : null}
        <form className="admin-form" onSubmit={submit}>
          <label htmlFor="ann-type">Type</label>
          <select
            id="ann-type"
            className="admin-select"
            value={type}
            onChange={(e) => setType(e.target.value)}
            disabled={sending}
          >
            <option value="PLATFORM_ANNOUNCEMENT">Platform announcement</option>
            <option value="MAINTENANCE">Maintenance</option>
            <option value="WARNING">Warning notice</option>
          </select>

          <label htmlFor="ann-audience">Audience (optional)</label>
          <select
            id="ann-audience"
            className="admin-select"
            value={userType}
            onChange={(e) => setUserType(e.target.value)}
            disabled={sending}
          >
            <option value="">All active users</option>
            <option value="Student">Students only</option>
            <option value="Public">Public users only</option>
          </select>

          <label htmlFor="ann-msg">Message</label>
          <textarea
            id="ann-msg"
            className="admin-input"
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Maintenance tonight 10pm–11pm…"
            disabled={sending}
          />

          <button type="submit" className="admin-btn admin-btn--primary" disabled={sending}>
            {sending ? "Sending…" : "Send notification"}
          </button>
        </form>
      </section>
    </>
  );
}
