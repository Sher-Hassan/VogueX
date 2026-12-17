// Spinner shown while a page waits for data (e.g. checking the saved login)
export default function PageSpinner({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status">
      <div className="spinner" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
