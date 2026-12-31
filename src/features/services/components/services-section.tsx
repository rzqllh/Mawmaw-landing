import { Copy } from "@/components/layout/language";
import { editorialCopy } from "@/data/editorial-copy";
import type { SiteSetting } from "@/shared/db-types";
import Link from "next/link";
import { CatalogUnavailable } from "@/components/feedback/catalog-unavailable";
import { getProjectsSection } from "@/features/projects";
import {
  presentService,
  serviceKey,
} from "@/components/layout/reference-photos";
import { getServicesSectionData } from "../api/services-queries";
import { InteractiveServices } from "./interactive-services";

const needs: Record<string, string> = {
  "desain-interior": "Merencanakan tata ruang",
  "konsultasi-desain": "Memilih bahan dan warna",
  "visualisasi-3d": "Melihat rancangan dalam 3D",
};

export async function ServicesSection({
  settings,
  compact = false,
}: {
  settings: SiteSetting;
  compact?: boolean;
}) {
  const result = await getServicesSectionData();
  const services = result.status === "ready" ? result.data : [];
  const catalog = compact ? null : await getProjectsSection();
  const render =
    catalog?.status === "ready"
      ? catalog.data.find(
          (p) =>
            p.coverImage.portfolioConcept &&
            /^Render 3D/i.test(p.coverImage.alt),
        )?.coverImage
      : undefined;
  const list = services.map((s) => ({
    ...presentService(s, render),
    key: serviceKey(s),
  }));
  const contexts = list.filter(
    (s) => s.key === "commercial" || s.key === "residential",
  );
  const kinds = list.filter((s) => !contexts.includes(s));
  const highlights = kinds.filter((s) => s.key && needs[s.key]);
  const description = editorialCopy("servicesDesc", settings.servicesDesc);
  return (
    <section
      id="layanan"
      className={compact ? "studio-dark service-short" : "service-index"}
      aria-labelledby="services-title"
    >
      <div className="section-container">
        <div>
          <h2
            id="services-title"
            tabIndex={-1}
            className={
              !compact &&
              editorialCopy("servicesTitle", settings.servicesTitle) ===
                "Layanan desain"
                ? "sr-only"
                : "studio-title"
            }
          >
            <Copy>
              {editorialCopy("servicesTitle", settings.servicesTitle)}
            </Copy>
          </h2>
          {description && (
            <p className="lead">
              <Copy>{description}</Copy>
            </p>
          )}
          {compact && (
            <Link className="studio-inline" href="/services">
              <Copy>Semua layanan</Copy>
            </Link>
          )}
        </div>
        {!list.length ? (
          result.status === "unavailable" ? (
            <CatalogUnavailable label="Layanan" />
          ) : (
            <p>
              <Copy>Daftar layanan sedang disiapkan.</Copy>{" "}
              <Link className="studio-inline" href="/consultation">
                <Copy>Diskusikan kebutuhan ruang</Copy>
              </Link>
            </p>
          )
        ) : compact ? (
          <ul>
            {(highlights.length ? highlights : list).slice(0, 3).map((s) => (
              <li key={s.id}>
                <Link
                  href={s.key ? "/consultation?service=" + s.key : "/services"}
                >
                  <Copy>{(s.key && needs[s.key]) || s.title}</Copy>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <>
            {kinds.length > 0 && <InteractiveServices services={kinds} />}
            <noscript>
              <dl>
                {kinds.map((s) => (
                  <div key={s.id}>
                    <dt>
                      <Copy>{s.title}</Copy>
                    </dt>
                    <dd>
                      <Copy>{s.description}</Copy>
                    </dd>
                  </div>
                ))}
              </dl>
            </noscript>
            {contexts.length > 0 && (
              <section className="service-context">
                <h2 className="studio-title">
                  <Copy>Jenis ruang</Copy>
                </h2>
                {contexts.map((s) => (
                  <div key={s.id}>
                    <h3 className="studio-subtitle">
                      <Copy>
                        {s.key === "commercial"
                          ? "Interior usaha"
                          : "Interior hunian"}
                      </Copy>
                    </h3>
                    <p>
                      <Copy>{s.description}</Copy>
                    </p>
                    <Link
                      className="studio-inline"
                      href={"/consultation?service=" + s.key}
                    >
                      <Copy>
                        {s.key === "commercial"
                          ? "Bahas ruang usaha"
                          : "Bahas hunian"}
                      </Copy>
                    </Link>
                  </div>
                ))}
              </section>
            )}
          </>
        )}
      </div>
    </section>
  );
}
