import { useCallback, useEffect, useState } from "react";
import { Building2, Eye, Pencil, Plus, Search } from "lucide-react";
import {
  createAdminEmployer,
  getAdminEmployers,
  getEmployerOptions,
  updateAdminEmployer,
} from "../../apiService";
import {
  Button,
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

  const loadEmployers = useCallback(
    async (term = search) => {
      try {
        const data = await getAdminEmployers(token, term);
        setRows(Array.isArray(data) ? data : []);
        setError("");
      } catch (err) {
        if (err?.status === 404) {
          // Graceful fallback to public approved employers list until /admin/employers/ is live
          try {
            const fallback = await getEmployerOptions();
            setRows(Array.isArray(fallback) ? fallback : []);
            setError("Showing approved employers. Full employer management requires the /admin/employers/ backend endpoint.");
          } catch {
            setError(err.message);
          }
        } else {
          setError(err.message || "Could not load hospitals.");
        }
      }
    },
    [token, search],
  );

  useEffect(() => {
    let active = true;
    getAdminEmployers(token, "")
      .then((data) => {
        if (active) {
          setRows(Array.isArray(data) ? data : []);
          setError("");
        }
      })
      .catch(async (err) => {
        if (!active) return;
        if (err?.status === 404) {
          try {
            const fallback = await getEmployerOptions();
            if (active) {
              setRows(Array.isArray(fallback) ? fallback : []);
              setError("Showing approved employers. Full employer management requires the /admin/employers/ backend endpoint.");
            }
          } catch {
            if (active) setError(err.message);
          }
        } else {
          setError(err.message || "Could not load hospitals.");
        }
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

  if (loading) return <PageSkeleton cards={2} />;

  return (
    <div className="pnr-stack-lg">
      <header style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "var(--space-4)" }}>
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
        <div className="pnr-alert tone-info" role="status">
          <span>{error}</span>
        </div>
      )}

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
            <Input label="LGA" name="lga" defaultValue={editTarget.lga || ""} />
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
    </div>
  );
}
