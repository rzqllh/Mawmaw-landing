export default function PublicLoading() {
  return <section className="section-container studio-hero" aria-busy="true">
    <div className="studio-intro"><p role="status">Memuat Mawmaw Interior…</p>
      <div className="mt-6 h-24 w-full animate-pulse bg-forest-900/10" aria-hidden="true" /></div>
    <div className="hero-photo animate-pulse bg-forest-900/10" aria-hidden="true" />
  </section>;
}
