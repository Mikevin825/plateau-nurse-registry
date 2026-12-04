import { useState } from "react";
import Button from "./Button";

export default function DataList({
  rows = [],
  columns = [],
  renderMobileCard,
  rowKey = (row) => row.id,
  pageSize = 20,
  empty = null,
}) {
  const [pagination, setPagination] = useState({ rows, pageSize, count: pageSize });

  const visibleCount =
    pagination.rows === rows && pagination.pageSize === pageSize
      ? pagination.count
      : pageSize;

  if (!rows.length) {
    return empty;
  }

  const visibleRows = rows.slice(0, visibleCount);
  const hasMore = visibleCount < rows.length;

  return (
    <div>
      <div className="pnr-datalist-cards">
        {visibleRows.map((row) => (
          <article key={rowKey(row)} className="pnr-datalist-card">
            {renderMobileCard(row)}
          </article>
        ))}
      </div>

      <div className="pnr-datalist-table-card">
        <div className="pnr-table-scroll">
          <table className="pnr-table">
            <thead>
              <tr>
                {columns.map((col) => (
                  <th key={col.key} style={col.headerStyle}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={rowKey(row)}>
                  {columns.map((col) => (
                    <td key={col.key} style={col.cellStyle}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {hasMore && (
        <div style={{ marginTop: "var(--space-5)", display: "flex", justifyContent: "center" }}>
          <Button
            variant="secondary"
            size="compact"
            onClick={() =>
              setPagination({ rows, pageSize, count: visibleCount + pageSize })
            }
          >
            Load more ({rows.length - visibleCount} remaining)
          </Button>
        </div>
      )}
    </div>
  );
}
