"use client";

import { useState } from "react";
import { IconSearch, IconChevronLeft, IconChevronRight } from "@tabler/icons-react";

export interface Column<T> {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onSearch?: (q: string) => void;
  searchPlaceholder?: string;
  actions?: (row: T) => React.ReactNode;
  filters?: React.ReactNode;
  loading?: boolean;
}

export default function DataTable<T extends { id: string }>({
  columns, data, total, page, limit,
  onPageChange, onSearch, searchPlaceholder = "Search...",
  actions, filters, loading,
}: DataTableProps<T>) {
  const [search, setSearch] = useState("");
  const totalPages = Math.ceil(total / limit);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    onSearch?.(search);
  }

  return (
    <div>
      <div className="d-flex flex-wrap gap-2 mb-3 align-items-center">
        {onSearch && (
          <form onSubmit={handleSearch} className="d-flex gap-2">
            <div className="input-group" style={{ width: 260 }}>
              <span className="input-group-text"><IconSearch size={14} /></span>
              <input
                className="form-control form-control-sm"
                placeholder={searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button className="btn btn-sm btn-primary" type="submit">Search</button>
          </form>
        )}
        {filters}
      </div>

      <div className="table-responsive">
        <table className="table table-vcenter table-hover card-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
              {actions && <th className="text-end">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} className="text-center py-4">
                  <span className="spinner-border spinner-border-sm me-2" />Loading...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} className="text-center py-4 text-muted">
                  No records found
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr key={row.id}>
                  {columns.map((col) => (
                    <td key={col.key}>
                      {col.render ? col.render(row) : String((row as any)[col.key] ?? "")}
                    </td>
                  ))}
                  {actions && <td className="text-end">{actions(row)}</td>}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="d-flex align-items-center justify-content-between mt-3">
          <div className="text-muted" style={{ fontSize: 13 }}>
            Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
          </div>
          <div className="d-flex gap-1">
            <button
              className="btn btn-sm btn-ghost-secondary"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              <IconChevronLeft size={14} />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
              return (
                <button
                  key={p}
                  className={`btn btn-sm ${p === page ? "btn-primary" : "btn-ghost-secondary"}`}
                  onClick={() => onPageChange(p)}
                >
                  {p}
                </button>
              );
            })}
            <button
              className="btn btn-sm btn-ghost-secondary"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              <IconChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
