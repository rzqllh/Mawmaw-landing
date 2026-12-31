import { Copy } from "@/components/layout/language";
export default function PublicLoading() {
  return (
    <section
      className="section-container studio-band min-h-[70svh]"
      aria-busy="true"
    >
      <div>
        <p role="status">
          <Copy>Memuat Mawmaw Interior…</Copy>
        </p>
        <div
          className="mt-6 h-24 w-full animate-pulse bg-forest-900/10"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
