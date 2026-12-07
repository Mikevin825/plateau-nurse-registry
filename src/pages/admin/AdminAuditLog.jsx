import { useEffect, useState } from "react";
import { ClipboardList, Search } from "lucide-react";
import { getAdminAuditLogs } from "../../apiService";
import {
  Button,
  DataList,
  EmptyState,
  Input,
  PageSkeleton,
  Select,
} from "../../components/ui";
import { formatDate } from "../../lib/format";

const formatAction = (action) =>
  String(action || "").replaceAll("_", " ");

export default function AdminAuditLog() {
  const token = localStorage.getItem("token");
  const [actor, setActor] = useState("");
  const [action, setAction] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({
    key: null,
    rows: [],
    count: 0,
    hasNext: false,
    hasPrev: false,
    error: "",
  });

  const queryKey = `${actor}::${action}::${search}::${page}::${reloadKey}`;

  useEffect(() => {
    let active = true;
    getAdminAuditLogs(token, { actor, action, search, page })
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data?.results)
          ? data.results
          : Array.isArray(data)
            ? data
            : [];
        setState({
          key: queryKey,
          rows: list,
          count: data?.count ?? list.length,
          hasNext: Boolean(data?.next),
          hasPrev: Boolean(data?.previous),
          error: "",
        });
      })
      .catch((err) => {
        if (active) {
          setState({
            key: queryKey,
            rows: [],
            count: 0,
            hasNext: false,
            hasPrev: false,
            error:
              err.message || "Could not load audit log.",
          });
        }
      });
    return () => {
      active = false;
    };
  }, [token, actor, action, search, page, reloadKey, queryKey]);

  const loading = state.key !== queryKey;

  return (
    <div className="pnr-stack-lg">
      <header className="pnr-stack-sm">
        <h1 className="pnr-title">
          Audit <span className="pnr-serif-accent">log.</span>
        </h1>
        <p className="pnr-lead">
          Read-only record of reviewer decisions, exports, and staff account changes.
        </p>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 210px), 1fr))",
          gap: "var(--space-3)",
          alignItems: "end",
        }}
      >
        <Input
          id="audit-search"
          label="Search target or note"
          type="search"
          placeholder="Name, NANNM ID, or detail"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          leadingIcon={<Search size={18} strokeWidth={1.75} />}
          pill
        />
        <Input
          id="audit-actor"
          label="Actor email"
          placeholder="staff@nannm.org"
          value={actor}
          onChange={(e) => {
            setActor(e.target.value);
            setPage(1);
          }}
        />
        <Select
          id="audit-action"
          label="Action"
          value={action}
          onChange={(e) => {
            setAction(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All actions</option>
          <option value="approve">Approve</option>
          <option value="request_corrections">Request corrections</option>
          <option value="reject">Reject</option>
          <option value="suspend">Suspend</option>
          <option value="revoke">Revoke</option>
          <option value="reinstate">Reinstate</option>
          <option value="delete">Delete</option>
          <option value="export_csv">Export CSV</option>
          <option value="staff_account_change">Staff account change</option>
          <option value="confirm_employment">Confirm employment</option>
          <option value="reject_employment">Reject employment</option>
        </Select>
        {(actor || action || search) && (
          <div>
            <Button
              variant="secondary"
              size="compact"
              onClick={() => {
                setActor("");
                setAction("");
                setSearch("");
                setPage(1);
              }}
            >
              Reset
            </Button>
          </div>
        )}
      </div>

      {state.error && (
        <div className="pnr-alert tone-bad" role="alert">
          <span>{state.error}</span>
          <Button
            variant="secondary"
            size="compact"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <PageSkeleton cards={2} />
      ) : (
        <>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "var(--space-2)",
            }}
          >
            <p className="pnr-helper pnr-tabular">
              {state.count} {state.count === 1 ? "event" : "events"}
            </p>
            {(state.hasPrev || state.hasNext) && (
              <div style={{ display: "flex", gap: "var(--space-2)" }}>
                <Button
                  variant="secondary"
                  size="compact"
                  disabled={!state.hasPrev}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="compact"
                  disabled={!state.hasNext}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
          <DataList
            rows={state.rows}
            empty={
              <EmptyState
                icon={ClipboardList}
                title="No audit events recorded"
                description="Administrative actions and review decisions will appear here."
              />
            }
            renderMobileCard={(row) => (
              <>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <strong>{formatAction(row.action)}</strong>
                  <span className="pnr-helper pnr-tabular">
                    {formatDate(row.created_at)}
                  </span>
                </div>
                <div className="pnr-helper">
                  Actor: {row.actor_email || row.actor || "System"}
                </div>
                <div style={{ fontSize: "0.875rem" }}>
                  Target:{" "}
                  <strong>{row.target_label || row.target_id || "—"}</strong>
                </div>
                {row.detail && <div className="pnr-helper">{row.detail}</div>}
              </>
            )}
            columns={[
              {
                key: "time",
                label: "Time",
                render: (r) => (
                  <span className="pnr-tabular">{formatDate(r.created_at)}</span>
                ),
              },
              {
                key: "actor",
                label: "Actor",
                render: (r) => (
                  <div>
                    <div style={{ fontWeight: 500 }}>
                      {r.actor_email || r.actor || "System"}
                    </div>
                    {r.actor_role && (
                      <div className="pnr-mono-label">{r.actor_role}</div>
                    )}
                  </div>
                ),
              },
              {
                key: "action",
                label: "Action",
                render: (r) => <strong>{formatAction(r.action)}</strong>,
              },
              {
                key: "target",
                label: "Target",
                render: (r) => r.target_label || r.target_id || "—",
              },
              {
                key: "detail",
                label: "Detail",
                render: (r) => r.detail || "—",
              },
            ]}
          />
        </>
      )}
    </div>
  );
}
