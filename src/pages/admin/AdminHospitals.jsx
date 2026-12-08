import { useCallback, useEffect, useState } from "react";
import { Building2, Check, Eye, Merge, Pencil, Plus, Search, X } from "lucide-react";
import {
  createAdminEmployer,
  getAdminEmployerRequests,
  getAdminEmployers,
  mergeAdminEmployers,
  reviewAdminEmployerRequest,
  updateAdminEmployer,
} from "../../apiService";
import {
  Button,
  Card,
  DataList,
  Dialog,
  EmptyState,
  Input,
  PageSkeleton,
  Select,
  StatusBadge,
  useToast,
} from "../../components/ui";

export default function AdminHospitals() {
  const token = localStorage.getItem("token");
  const { showToast } = useToast();
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detailRow, setDetailRow] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [requests, setRequests] = useState([]);
  const [requestDecision, setRequestDecision] = useState(null);
  const [requestError, setRequestError] = useState("");
  const [merging, setMerging] = useState(false);
  const [mergeSource, setMergeSource] = useState("");
  const [mergeTarget, setMergeTarget] = useState("");
  const [mergeBusy, setMergeBusy] = useState(false);

  const loadEmployers = useCallback(
    async (term = search) => {
      try {
        const data = await getAdminEmployers(token, term);
        setRows(Array.isArray(data) ? data : []);
        setError("");
      } catch (err) {
        setError(err.message || "Could not load hospitals.");
      }
    },
    [token, search],
  );

  const loadRequests = useCallback(async () => {
    try {
      const data = await getAdminEmployerRequests(token, "pending");
      setRequests(Array.isArray(data) ? data : []);
    } catch {
      setRequests([]);
    }
  }, [token]);

  useEffect(() => {
    let active = true;
    Promise.all([getAdminEmployers(token, ""), getAdminEmployerRequests(token, "pending")])
      .then(([employers, pending]) => {
        if (!active) return;
        setRows(Array.isArray(employers) ? employers : []);
        setRequests(Array.isArray(pending) ? pending : []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Could not load hospitals.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const filtered = rows.filter((row) =>
    `${row.name} ${row.lga || ""} ${row.type || ""}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  async function handleSave(event) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const payload = {
      name: form.name,
      type: form.type,
      lga: form.lga,
      contact_email: form.contact_email,
      approved: form.approved === "true",
    };
    setBusy(true);
    try {
      if (isAdding) {
        await createAdminEmployer(payload, token);
        showToast("Hospital added.");
      } else {
        await updateAdminEmployer(editTarget.id, payload, token);
        showToast("Hospital updated.");
      }
      setEditTarget(null);
      setIsAdding(false);
      await loadEmployers(search);
    } catch (err) {
      showToast(err.message || "Could not save hospital.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function reviewRequest(event) {
    event.preventDefault();
    if (!requestDecision) return;
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setRequestError("");
    try {
      await reviewAdminEmployerRequest(
        requestDecision.id,
        {
          action: requestDecision.action,
          lga: form.lga || "",
          employer_type: form.employer_type || requestDecision.type,
          reason: form.reason || "",
        },
        token,
      );
      setRequestDecision(null);
      await Promise.all([loadRequests(), loadEmployers(search)]);
      showToast(
        requestDecision.action === "approve"
          ? "Employer request approved."
          : "Employer request rejected.",
      );
    } catch (err) {
      const message = err.message || "Could not review employer request.";
      setRequestError(message);
      showToast(message, { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function runMerge(event) {
    event.preventDefault();
    if (!mergeSource || !mergeTarget) {
      showToast("Choose both a source and a target hospital.", { tone: "error" });
      return;
    }
    setMergeBusy(true);
    try {
      await mergeAdminEmployers(Number(mergeSource), Number(mergeTarget), token);
      setMerging(false);
      setMergeSource("");
      setMergeTarget("");
      await loadEmployers(search);
      showToast("Hospitals merged.");
    } catch (err) {
      showToast(err.message || "Could not merge hospitals.", { tone: "error" });
    } finally {
      setMergeBusy(false);
    }
  }

  if (loading) return <PageSkeleton cards={2} />;

  return (
    <div className="pnr-stack-lg">
      <header className="pnr-page-heading">
        <div className="pnr-stack-sm">
          <h1 className="pnr-title">
            Approved <span className="pnr-serif-accent">hospitals.</span>
          </h1>
          <p className="pnr-lead">
            Manage approved employers and verify custom institutions entered by nurses.
          </p>
        </div>

        <Button
          size="compact"
          positiveDot
          onClick={() => {
            setEditTarget({ name: "", type: "hospital", lga: "", contact_email: "", approved: true });
            setIsAdding(true);
          }}
        >
          <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
          Add hospital
        </Button>
      </header>

      {error && (
        <div className="pnr-alert tone-bad" role="alert">
          <span>{error}</span>
          <Button
            variant="secondary"
            size="compact"
            onClick={() => loadEmployers(search)}
          >
            Retry
          </Button>
        </div>
      )}

      <section className="pnr-stack-sm" aria-labelledby="pending-employers-heading">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--space-2)" }}>
          <h2 id="pending-employers-heading" style={{ margin: 0, fontSize: "1.125rem", fontWeight: 600 }}>
            Pending employer requests
            {requests.length > 0 ? ` (${requests.length})` : ""}
          </h2>
          {rows.length > 1 && (
            <Button variant="secondary" size="compact" onClick={() => setMerging(true)}>
              <Merge size={14} strokeWidth={1.75} aria-hidden="true" />
              Merge hospitals
            </Button>
          )}
        </div>

        {requests.length === 0 ? (
          <Card soft>
            <p className="pnr-helper" style={{ margin: 0 }}>
              No employer requests awaiting review.
            </p>
          </Card>
        ) : (
          <div className="pnr-stack-sm">
            {requests.map((request) => (
              <Card key={request.id}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "var(--space-3)" }}>
                  <div className="pnr-stack-sm" style={{ gap: 4 }}>
                    <strong>{request.requested_name}</strong>
                    <span className="pnr-helper">
                      Requested by {request.nurse_name || `nurse #${request.nurse_id}`}
                      {request.lga ? ` · ${request.lga}` : ""}
                      {request.type ? ` · ${request.type.replaceAll("_", " ")}` : ""}
                    </span>
                    {request.contact_email && (
                      <span className="pnr-helper">{request.contact_email}</span>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: "var(--space-2)", alignItems: "flex-start" }}>
                    <Button
                      size="compact"
                      positiveDot
                      onClick={() => {
                        setRequestError("");
                        setRequestDecision({ ...request, action: "approve" });
                      }}
                    >
                      <Check size={14} strokeWidth={2} aria-hidden="true" />
                      Approve
                    </Button>
                    <Button
                      variant="secondary"
                      size="compact"
                      onClick={() => {
                        setRequestError("");
                        setRequestDecision({ ...request, action: "reject" });
                      }}
                    >
                      <X size={14} strokeWidth={2} aria-hidden="true" />
                      Reject
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <div style={{ maxWidth: 420 }}>
        <Input
          id="admin-hosp-search"
          label="Search hospitals"
          type="search"
          placeholder="Hospital name or LGA"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leadingIcon={<Search size={18} strokeWidth={1.75} />}
          pill
        />
      </div>

      <DataList
        rows={filtered}
        empty={
          <EmptyState
            icon={Building2}
            title="No hospitals found"
            description="Approved institutions and custom workplaces appear here."
          />
        }
        renderMobileCard={(row) => (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "var(--space-2)" }}>
              <div>
                <div style={{ fontWeight: 600 }}>{row.name}</div>
                <div className="pnr-helper">
                  {row.type || "Hospital"} · {row.lga || "LGA not set"}
                </div>
              </div>
              <StatusBadge status={row.approved === false ? "pending" : "active"} labelOverride={row.approved === false ? "Unapproved" : "Approved"} />
            </div>
            <div style={{ display: "flex", gap: "var(--space-2)" }}>
              <Button size="compact" onClick={() => setDetailRow(row)}>
                <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
                View
              </Button>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => {
                  setEditTarget(row);
                  setIsAdding(false);
                }}
              >
                <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />
                Edit
              </Button>
            </div>
          </>
        )}
        columns={[
          { key: "name", label: "Institution", render: (r) => <strong>{r.name}</strong> },
          { key: "type", label: "Type", render: (r) => r.type || "Hospital" },
          { key: "lga", label: "LGA", render: (r) => r.lga || "—" },
          {
            key: "status",
            label: "Status",
            render: (r) => (
              <StatusBadge
                status={r.approved === false ? "pending" : "active"}
                labelOverride={r.approved === false ? "Unapproved" : "Approved"}
              />
            ),
          },
          {
            key: "actions",
            label: "Actions",
            render: (r) => (
              <div style={{ display: "flex", gap: "var(--space-2)" }}>
                <Button size="compact" onClick={() => setDetailRow(r)}>
                  <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
                  View
                </Button>
                <Button
                  variant="secondary"
                  size="compact"
                  onClick={() => {
                    setEditTarget(r);
                    setIsAdding(false);
                  }}
                >
                  <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />
                  Edit
                </Button>
              </div>
            ),
          },
        ]}
      />

      <Dialog
        open={Boolean(detailRow)}
        onClose={() => setDetailRow(null)}
        eyebrow="INSTITUTION DETAIL"
        title={detailRow?.name || ""}
      >
        {detailRow && (
          <div className="pnr-stack-md">
            <StatusBadge
              status={detailRow.approved === false ? "pending" : "active"}
              labelOverride={detailRow.approved === false ? "Unapproved" : "Approved"}
            />
            <dl style={{ margin: 0, display: "grid", gap: "var(--space-3)", fontSize: "0.9375rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <dt style={{ color: "var(--ink-62)" }}>Type</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>{detailRow.type || "Hospital"}</dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <dt style={{ color: "var(--ink-62)" }}>LGA</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>{detailRow.lga || "Not set"}</dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <dt style={{ color: "var(--ink-62)" }}>Contact email</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>{detailRow.contact_email || "Not set"}</dd>
              </div>
            </dl>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => {
                  const target = detailRow;
                  setDetailRow(null);
                  setEditTarget(target);
                  setIsAdding(false);
                }}
              >
                <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />
                Edit hospital
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <Dialog
        open={Boolean(editTarget)}
        onClose={() => {
          setEditTarget(null);
          setIsAdding(false);
        }}
        eyebrow="INSTITUTION"
        title={isAdding ? "Add hospital" : `Edit ${editTarget?.name || ""}`}
      >
        {editTarget && (
          <form onSubmit={handleSave} className="pnr-stack-sm">
            <Input label="Hospital name" name="name" defaultValue={editTarget.name} required />
            <Select label="Type" name="type" defaultValue={editTarget.type || "hospital"}>
              <option value="hospital">Hospital</option>
              <option value="primary_health_centre">Primary health centre</option>
              <option value="clinic">Clinic</option>
              <option value="other">Other</option>
            </Select>
            <Input label="LGA" name="lga" defaultValue={editTarget.lga || ""} required />
            <Input label="Contact email" optional name="contact_email" type="email" defaultValue={editTarget.contact_email || ""} />
            <Select label="Approval status" name="approved" defaultValue={String(editTarget.approved !== false)}>
              <option value="true">Approved</option>
              <option value="false">Unapproved</option>
            </Select>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => {
                  setEditTarget(null);
                  setIsAdding(false);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" size="compact" loading={busy} positiveDot>
                {busy ? "Saving…" : "Save"}
              </Button>
            </div>
          </form>
        )}
      </Dialog>

      <Dialog
        open={Boolean(requestDecision)}
        onClose={() => setRequestDecision(null)}
        eyebrow="EMPLOYER REQUEST"
        title={
          requestDecision
            ? `${requestDecision.action === "approve" ? "Approve" : "Reject"} ${requestDecision.requested_name}`
            : ""
        }
      >
        {requestDecision && (
          <form onSubmit={reviewRequest} className="pnr-stack-sm">
            {requestDecision.action === "approve" ? (
              <>
                <p className="pnr-helper" style={{ margin: 0 }}>
                  Approval creates an approved employer, links the nurse, and notifies them.
                </p>
                <Input label="LGA" name="lga" defaultValue={requestDecision.lga || ""} required />
                <Select label="Type" name="employer_type" defaultValue={requestDecision.type || "hospital"}>
                  <option value="hospital">Hospital</option>
                  <option value="primary_health_centre">Primary health centre</option>
                  <option value="clinic">Clinic</option>
                  <option value="other">Other</option>
                </Select>
              </>
            ) : (
              <>
                <p className="pnr-helper" style={{ margin: 0 }}>
                  Tell the nurse why this employer request was rejected.
                </p>
                <Input label="Reason" name="reason" required />
              </>
            )}
            {requestError && (
              <div className="pnr-alert tone-bad" role="alert">
                <span>{requestError}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-2)" }}>
              <Button variant="secondary" size="compact" onClick={() => setRequestDecision(null)}>
                Cancel
              </Button>
              <Button type="submit" size="compact" loading={busy} positiveDot={requestDecision.action === "approve"}>
                {busy ? "Saving…" : requestDecision.action === "approve" ? "Approve employer" : "Reject request"}
              </Button>
            </div>
          </form>
        )}
      </Dialog>

      <Dialog
        open={merging}
        onClose={() => setMerging(false)}
        eyebrow="MERGE HOSPITALS"
        title="Merge duplicate hospitals"
      >
        <form onSubmit={runMerge} className="pnr-stack-sm">
          <p className="pnr-helper" style={{ margin: 0 }}>
            Nurses and HR accounts move from the source hospital to the target, then the source is deleted.
          </p>
          <Select label="Source hospital" value={mergeSource} onChange={(e) => setMergeSource(e.target.value)} required>
            <option value="">Choose a hospital</option>
            {rows.map((row) => (
              <option key={row.id} value={row.id}>{row.name}</option>
            ))}
          </Select>
          <Select label="Target hospital" value={mergeTarget} onChange={(e) => setMergeTarget(e.target.value)} required>
            <option value="">Choose a hospital</option>
            {rows.filter((row) => String(row.id) !== String(mergeSource)).map((row) => (
              <option key={row.id} value={row.id}>{row.name}</option>
            ))}
          </Select>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-2)" }}>
            <Button variant="secondary" size="compact" onClick={() => setMerging(false)}>
              Cancel
            </Button>
            <Button type="submit" size="compact" loading={mergeBusy}>
              {mergeBusy ? "Merging…" : "Merge hospitals"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
