export default function AdminLoading() {
  return <div className="mx-auto max-w-5xl space-y-4" aria-busy="true" aria-label="Memuat konten admin">
    <p role="status" className="text-sm text-text-secondary">Memuat konten…</p>
    <div className="h-8 w-48 animate-pulse rounded-md bg-forest-100" />
    {[0,1,2].map(n=><div key={n} className="h-28 animate-pulse rounded-xl border border-forest-900/10 bg-surface" />)}
  </div>;
}
