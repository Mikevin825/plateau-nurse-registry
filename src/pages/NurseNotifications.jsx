import { useEffect, useState } from "react";
import { ArrowRight, Bell, CheckCheck, Clock, FileCheck } from "lucide-react";
import { getNurseActivity, markNurseNotificationsRead } from "../apiService";
import {
  Button,
  Card,
  EmptyState,
  PageSkeleton,
  StatusBadge,
} from "../components/ui";
import { formatDate } from "../lib/format";

const READ_KEY = "pnr_nurse_read_ids_v1";
const READ_EVENT = "pnr:nurse-notifications-read";

function loadReadSet() {
  try {
    return new Set(JSON.parse(localStorage.getItem(READ_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

export default function NurseNotifications() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [readIds, setReadIds] = useState(loadReadSet);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    let active = true;
    getNurseActivity(token)
      .then((activity) => {
        const reminders = (activity?.notifications || []).map((item) => ({
          id: `notification-${item.id}-${item.status}`,
          rawId: item.id,
          type: "reminder",
          title: "Licence expiry status",
          message: `Licence expiry date: ${formatDate(item.licence_expiry)}. Recorded status: ${item.status}.`,
          date: item.sent_at ? formatDate(item.sent_at) : "Recorded",
          status: item.status,
          actionTo: "/nurse/licence",
          actionLabel: "Open licence page",
        }));
        const docs = (activity?.documents || []).map((item) => {
          const isRejected =
            String(item.decision || "").toLowerCase() === "rejected";
          const isApproved =
            String(item.decision || "").toLowerCase() === "approved";
          return {
            id: `document-${item.id}-${item.decision}`,
            rawId: item.id,
            type: "licence",
            title: `${item.document_type === "renewal" ? "Renewal" : "Initial licence"} document`,
            message:
              item.reason || "Document review status recorded by the registry.",
            date: formatDate(item.uploaded_at),
            status: item.decision,
            actionTo: isApproved
              ? "/nurse/id-card"
              : isRejected && item.document_type !== "renewal"
                ? "/nurse/dashboard"
                : "/nurse/licence",
            actionLabel: isApproved
              ? "View ID card"
              : isRejected
                ? "Review & fix"
                : "View history",
          };
        });
        if (active) setItems([...docs, ...reminders]);
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load updates.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  function markAllRead() {
    const next = new Set(readIds);
    items.forEach((item) => next.add(item.id));
    setReadIds(next);
    try {
      localStorage.setItem(READ_KEY, JSON.stringify([...next]));
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event(READ_EVENT));
    markNurseNotificationsRead(null, token).catch(() => {});
  }

  const visible = items.filter(
    (item) => filter === "all" || item.type === filter,
  );
  const unreadCount = items.filter((item) => !readIds.has(item.id)).length;

  if (loading) return <PageSkeleton cards={2} />;

  return (
    <div
      className="pnr-stack-lg"
      style={{ maxWidth: 720, marginInline: "auto" }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: "var(--space-3)",
        }}
      >
        <div className="pnr-stack-sm">
          <span className="pnr-mono-label is-positive">UPDATES</span>
          <h1 className="pnr-title">
            Registry <span className="pnr-serif-accent">activity.</span>
          </h1>
        </div>

        <div
          style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}
        >
          {[
            ["all", "All"],
            ["licence", "Reviews"],
            ["reminder", "Expiry log"],
          ].map(([key, label]) => (
            <Button
              key={key}
              variant={filter === key ? "primary" : "secondary"}
              size="compact"
              onClick={() => setFilter(key)}
            >
              {label}
            </Button>
          ))}
          {unreadCount > 0 && (
            <Button variant="ghost" size="compact" onClick={markAllRead}>
              <CheckCheck size={15} strokeWidth={1.75} aria-hidden="true" />
              Mark read ({unreadCount})
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="pnr-alert tone-bad" role="alert">
          <span>{error}</span>
        </div>
      )}

      {!error && visible.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No updates yet"
          description="Document review outcomes and recorded expiry updates will appear here."
          actionLabel="Back to home"
          actionTo="/nurse/dashboard"
        />
      ) : (
        <div className="pnr-stack-sm">
          {visible.map((item) => {
            const isUnread = !readIds.has(item.id);
            return (
              <Card
                key={item.id}
                style={{
                  padding: "18px 20px",
                  borderColor: isUnread ? "var(--line-strong)" : "var(--line)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "var(--space-3)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      gap: "var(--space-3)",
                      flex: "1 1 260px",
                    }}
                  >
                    <div
                      aria-hidden="true"
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        background: "var(--bg-soft)",
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                        color: "var(--ink)",
                      }}
                    >
                      {item.type === "reminder" ? (
                        <Clock size={18} strokeWidth={1.75} />
                      ) : (
                        <FileCheck size={18} strokeWidth={1.75} />
                      )}
                    </div>
                    <div className="pnr-stack-sm" style={{ gap: 6 }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        {isUnread && (
                          <span className="pnr-live-dot" aria-label="Unread" />
                        )}
                        <h2
                          style={{
                            margin: 0,
                            fontSize: "1rem",
                            fontWeight: 600,
                          }}
                        >
                          {item.title}
                        </h2>
                      </div>
                      <p
                        className="pnr-helper"
                        style={{ fontSize: "0.9375rem" }}
                      >
                        {item.message}
                      </p>
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          gap: "var(--space-3)",
                        }}
                      >
                        <span className="pnr-mono-label pnr-tabular">
                          {item.date}
                        </span>
                        <Button
                          to={item.actionTo}
                          variant="ghost"
                          size="compact"
                          onClick={() => {
                            const next = new Set(readIds);
                            next.add(item.id);
                            setReadIds(next);
                            try {
                              localStorage.setItem(
                                READ_KEY,
                                JSON.stringify([...next]),
                              );
                            } catch {
                              // ignore
                            }
                            window.dispatchEvent(new Event(READ_EVENT));
                          }}
                        >
                          {item.actionLabel}
                          <ArrowRight
                            size={14}
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </Button>
                      </div>
                    </div>
                  </div>
                  {item.status && <StatusBadge status={item.status} />}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
