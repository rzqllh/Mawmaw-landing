import { ProjectCard, getProjectBySlug, getRelatedProjects, getPublishedProjects } from "@/features/projects";
import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CalendarCheck,
  CaretLeft,
  MapPin,
} from "@phosphor-icons/react/dist/ssr";

import { isIllustrativeImage } from "@/shared/content/media-url";
import { MarkdownContent } from "@/components/ui/markdown-content";
import { Button } from "@/components/ui/button";
import { BlurImage } from "@/components/ui/blur-image";
import { LightboxTrigger } from "@/components/ui/lightbox-trigger";

type ProjectPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export const dynamicParams = true;

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Proyek Tidak Ditemukan",
    };
  }

  return {
    title: project.title,
    description: project.excerpt,
    alternates: {
      canonical: `/projects/${project.slug}`,
    },
    openGraph: {
      title: project.title,
      description: project.excerpt,
      url: `/projects/${project.slug}`,
      siteName: "Mawmaw Interior",
      type: "website",
      images: [
        {
          url: project.coverImage.src,
          width: 1200,
          height: 630,
          alt: project.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.excerpt,
      images: [project.coverImage.src],
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const relatedProjects = await getRelatedProjects(project.slug,project.category);

  return (
    <>
      <article>
        <header className="section-container relative pt-32 md:pt-40">
          <Button asChild variant="ghost" size="sm" className="mb-8">
            <Link href="/projects">
              <CaretLeft aria-hidden className="h-4 w-4" />
              Kembali
            </Link>
          </Button>
          <div className="grid gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:items-end">
            <div>
              <p className="text-sm font-semibold uppercase text-gold-700">
              {[project.category,project.coverImage.portfolioConcept?"Konsep desain":null,project.year].filter(Boolean).join(" · ")}
            </p>
            <ViewTransition name={`project-title-${project.slug}`} default="none" share="editorial-morph">
              <h1 className="mt-5 font-serif text-[clamp(3rem,7vw,7rem)] leading-[0.9] text-forest-900 text-balance">
                {project.title}
              </h1>
            </ViewTransition>
            <p className="mt-6 max-w-2xl text-base leading-8 text-text-secondary md:text-lg">
                {project.excerpt}
              </p>
            </div>
            {(project.location||project.year||project.scope.length>0)&&<div className="grid gap-3 rounded-xl border border-forest-200/60 bg-surface p-5 shadow-card sm:grid-cols-3">
              {project.location&&<ProjectMeta icon="location" label="Lokasi" value={project.location} />}
              {project.year&&<ProjectMeta icon="year" label="Tahun" value={project.year} />}
              {project.scope.length>0&&<ProjectMeta
                icon="scope"
                label="Lingkup"
                value={project.scope.join(", ")}
              />}
            </div>}
          </div>
          <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-2xl bg-background-muted shadow-soft">
            <ViewTransition name={`project-cover-${project.slug}`} default="none" share="editorial-morph">
              <BlurImage
                src={project.coverImage.src}
                alt={project.coverImage.alt}
                blurDataURL={project.coverImage.blurDataURL}
                fill
                priority
                sizes="100vw"
                className="object-cover"
                containerClassName="absolute inset-0"
              />
            </ViewTransition>
          </div>
          {isIllustrativeImage(project.coverImage)&&<p className="mt-3 text-sm text-text-secondary">Foto ilustrasi, bukan dokumentasi proyek.{project.coverImage.attribution ? <> Foto oleh <a className="underline underline-offset-4" href={project.coverImage.attribution.sourceUrl} target="_blank" rel="noreferrer">{project.coverImage.attribution.photographer} di Unsplash</a>.</> : " Kredit fotografer belum tercatat."}</p>}
        </header>

        <section className="section-container grid gap-10 py-16 md:py-24 lg:grid-cols-[0.72fr_1fr]">
          <div>
            <p className="text-sm font-semibold uppercase text-gold-700">
              Cerita Proyek
            </p>
            <h2 className="mt-4 font-serif text-4xl leading-none text-forest-900 md:text-6xl">
              {project.coverImage.portfolioConcept ? "Pendekatan desain" : "Tentang proyek ini"}
            </h2>
          </div>
          <div>
            <MarkdownContent content={project.description} title={project.title} variant="project" />

          </div>
        </section>

        {project.gallery.some(image=>image.src!==project.coverImage.src||!isIllustrativeImage(image))&&<section className="section-container pb-16 md:pb-24">
            <div className="mb-8 max-w-2xl">
              <p className="text-sm font-semibold uppercase text-gold-700">
                Galeri
              </p>
              <h2 className="mt-4 font-serif text-4xl leading-none text-forest-900 md:text-6xl">
                Detail ruang yang membentuk suasana.
              </h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
              {project.gallery && project.gallery.length > 0 ? (
                project.gallery.map((image, idx) => image.src===project.coverImage.src&&isIllustrativeImage(image)?null:(
                  <figure key={`${image.src}-${idx}`}>
                    <LightboxTrigger
                    images={project.gallery}
                    initialIndex={idx}
                    className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-background-muted shadow-card"
                  >
                    <BlurImage
                      src={image.src}
                      alt={image.alt}
                      blurDataURL={image.blurDataURL}
                      fill
                      sizes="(min-width: 1024px) 33vw, 100vw"
                      className="object-cover img-zoom"
                      containerClassName="absolute inset-0"
                    />
                    {isIllustrativeImage(image) && <span aria-hidden="true" className="absolute left-3 top-3 rounded-md bg-forest-950/90 px-2 py-1 text-xs text-white">Foto ilustrasi</span>}
                    </LightboxTrigger>
                    {isIllustrativeImage(image) && <figcaption className="mt-2 text-xs leading-relaxed text-text-secondary">Foto ilustrasi{image.attribution ? <> oleh <a className="underline underline-offset-2" href={image.attribution.sourceUrl} target="_blank" rel="noreferrer">{image.attribution.photographer}</a> di Unsplash.</> : ". Kredit fotografer belum tercatat."}</figcaption>}
                  </figure>
                ))
              ) : null}
            </div>
        </section>}
      </article>

      {relatedProjects.length > 0 ? <section className="section-container py-16 md:py-24 border-t border-forest-900/10">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase text-gold-700">
              Proyek Terkait
            </p>
            <h2 className="mt-4 font-serif text-4xl leading-none text-forest-900 md:text-5xl">
              Lihat pendekatan ruang lainnya.
            </h2>
          </div>
          <Button asChild variant="outline">
            <Link href="/projects" className="group">
              Semua Proyek
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
        
        {relatedProjects.length > 0 && (
          <div className="grid gap-5 md:grid-cols-3">
            {relatedProjects.map((item) => (
              <ProjectCard key={item.id} project={item} variant="compact" />
            ))}
          </div>
        )}
      </section> : <div className="section-container pb-16"><Button asChild variant="outline"><Link href="/projects">Semua Proyek</Link></Button></div>}
    </>
  );
}

function ProjectMeta({
  icon,
  label,
  value,
}: {
  icon: "location" | "year" | "scope";
  label: string;
  value: string;
}) {
  const Icon =
    icon === "location" ? MapPin : icon === "year" ? CalendarCheck : ArrowRight;

  return (
    <div>
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-pill bg-forest-50 text-forest-800">
        <Icon aria-hidden className="h-5 w-5" weight="duotone" />
      </div>
      <p className="text-xs font-semibold uppercase text-text-muted">{label}</p>
      <p className="mt-2 text-sm font-semibold leading-6 text-forest-900">
        {value}
      </p>
    </div>
  );
}
