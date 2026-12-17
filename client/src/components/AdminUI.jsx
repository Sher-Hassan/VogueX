import { Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { getInitials } from '../utils/format.js';

// Small building blocks shared by the admin pages.

// Page title + one-line description on the left, anything else on the right
export function AdminHeader({ title, subtitle, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[34px] font-semibold">{title}</h1>
        {subtitle && <span className="text-[14px] text-muted">{subtitle}</span>}
      </div>
      {children}
    </div>
  );
}

// Round avatar with initials + "Name · Admin" (top right of the products page)
export function AdminUser() {
  const { user } = useAuth();
  const name = user?.name || '';
  // "Shahaab Khan" → "Shahaab K."
  const parts = name.trim().split(/\s+/);
  const shortName = parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : name;

  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D9C3A5] text-[13px] font-semibold">
        {getInitials(name)}
      </div>
      <span className="text-[14px] font-medium">
        {shortName}
        {/* the seeded admin is simply called "Admin", so don't say it twice */}
        {name !== 'Admin' && <span className="font-normal text-muted"> · Admin</span>}
      </span>
    </div>
  );
}

// White card with a small label and a big number
export function StatCard({ label, value, danger = false }) {
  return (
    <div className="admin-card flex flex-col gap-2 p-5">
      <span className="text-[12px] font-semibold tracking-[.12em] text-muted">{label}</span>
      <span className={`text-[30px] font-semibold ${danger ? 'text-danger' : ''}`}>{value ?? '–'}</span>
    </div>
  );
}

// Search box with a magnifier icon
export function SearchInput({ id, label, placeholder, value, onChange, className = '' }) {
  return (
    <div className={`flex items-center gap-2 rounded-md border border-line-strong bg-white px-3 focus-within:border-ink ${className}`}>
      <Search size={17} strokeWidth={1.6} className="shrink-0 text-muted" aria-hidden="true" />
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted-light"
      />
    </div>
  );
}

// Grey placeholder rows while a table loads for the first time
export function SkeletonRows({ rows = 8, columns }) {
  return Array.from({ length: rows }, (_, r) => (
    <tr key={r} aria-hidden="true">
      {Array.from({ length: columns }, (_, c) => (
        <td key={c} className="!py-[22px]">
          <div className="h-[14px] animate-pulse rounded bg-card" />
        </td>
      ))}
    </tr>
  ));
}

const pageButton = 'h-9 rounded-md text-[13px]';

// "Showing 1–8 of 30 products" + Previous / page numbers / Next
// showNumbers=false gives only Previous and Next (orders page)
export function AdminPagination({ page, pages, total, limit, noun, onPageChange, showNumbers = true }) {
  const first = total === 0 ? 0 : (page - 1) * limit + 1;
  const last = Math.min(page * limit, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-row px-[18px] py-[14px] text-[14px] text-muted">
      <span>
        Showing {first}–{last} of {total} {noun}
      </span>
      <div className="flex gap-[6px] text-ink">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className={`btn-admin-outline ${pageButton} px-[14px]`}
        >
          Previous
        </button>
        {showNumbers &&
          Array.from({ length: pages }, (_, i) => i + 1).map((n) =>
            n === page ? (
              <button key={n} type="button" aria-current="page" className={`${pageButton} w-9 bg-ink text-white`}>
                {n}
              </button>
            ) : (
              <button key={n} type="button" onClick={() => onPageChange(n)} className={`btn-admin-outline ${pageButton} w-9`}>
                {n}
              </button>
            )
          )}
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pages}
          className={`btn-admin-outline ${pageButton} px-[14px]`}
        >
          Next
        </button>
      </div>
    </div>
  );
}
