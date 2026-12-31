import { Copy, LocalImage as Image } from "@/components/layout/language";
import { presentProject } from "@/components/layout/project-copy";
import {
  ProjectCard,
  getProjectBySlug,
  getRelatedProjects,
  getPublishedProjects,
} from "@/features/projects";
import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";

import { CaretLeft } from "@phosphor-icons/react/dist/ssr";
import { MediaCaption } from "@/components/layout/public-media";
import { LocalMarkdown as MarkdownContent } from "@/components/layout/local-markdown";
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
  const record = await getProjectBySlug(slug);
  const project = record && presentProject(record);

  if (!project) {
    return {
      title: "Proyek Tidak Ditemukan",
      robots: { index: false, follow: false },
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
          width: project.coverImage.width,
          height: project.coverImage.height,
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
  const record = await getProjectBySlug(slug);
  const project = record && presentProject(record);

  if (!project) {
    notFound();
  }

  const related = [
    ...(await getRelatedProjects(project.slug, project.category)),
  ]
    .sort(
      (a, b) =>
        Number(b.category === project.category) -
        Number(a.category === project.category),
    )
    .slice(0, 3);
  const cover = project.coverImage;
  const images = [cover, ...project.gallery].filter(
    (image, i, all) => all.findIndex((other) => other.src === image.src) === i,
  );
  const concept = cover.portfolioConcept;
  const coverPhoto = (
    <Image
      src={cover.src}
      alt={cover.alt}
      fill
      preload
      sizes="(min-width: 1376px) 1250px, 90vw"
      className="object-cover"
      placeholder={cover.blurDataURL ? "blur" : "empty"}
      blurDataURL={cover.blurDataURL}
    />
  );

  return (
    <article className="section-container detail-page">
      <header className="work-heading">
        <div>
          <Link href="/projects" className="studio-inline">
            <CaretLeft aria-hidden size={16} />
            <Copy>Portofolio desain</Copy>
          </Link>
          <p className="entry-meta">
            <Copy>
              {[project.category, project.location, project.year]
                .filter(Boolean)
                .join(" · ")}
            </Copy>
          </p>
          <h1 className="display-title">
            <Copy>{project.title}</Copy>
          </h1>
          <p className="catalog-description">
            <Copy>{project.excerpt}</Copy>
          </p>
        </div>
        <figure className="detail-cover" style={{ maxWidth: cover.width }}>
          <ViewTransition
            name={"project-cover-" + project.slug}
            default="none"
            share="editorial-morph"
          >
            <div
              className="studio-image"
              style={{ aspectRatio: cover.width + "/" + cover.height }}
            >
              {images.length > 1 ? (
                <LightboxTrigger images={images}>{coverPhoto}</LightboxTrigger>
              ) : (
                coverPhoto
              )}
            </div>
          </ViewTransition>
          <figcaption>
            <MediaCaption image={cover} />
            {concept && " · Aisyah"}
          </figcaption>
        </figure>
      </header>
      <section className="studio-band detail-description">
        <h2 className="studio-title">
          <Copy>{concept ? "Pendekatan desain" : "Tentang rancangan"}</Copy>
        </h2>
        <div>
          <MarkdownContent
            content={project.description}
            title={project.title}
            variant="project"
          />
          {project.scope.length > 0 && (
            <div className="mt-6 border-t border-forest-900/20 pt-5">
              <h3 className="studio-subtitle">
                <Copy>Lingkup desain</Copy>
              </h3>
              <ul className="mt-3 list-disc space-y-1 pl-6 text-text-secondary marker:text-gold-700">
                {project.scope.map((item, index) => (
                  <li key={index}>
                    <Copy>{item}</Copy>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
      {images.length > 1 && (
        <section
          aria-labelledby="gallery-title"
          className="studio-band studio-ruled"
        >
          <h2 id="gallery-title" className="studio-title mb-7">
            <Copy>Galeri</Copy>
          </h2>
          <div className="work-gallery">
            {images.slice(1).map((image, i) => (
              <figure key={image.src} style={{ maxWidth: image.width }}>
                <div
                  className="studio-image"
                  style={{ aspectRatio: image.width + "/" + image.height }}
                >
                  <LightboxTrigger images={images} initialIndex={i + 1}>
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      sizes="(min-width: 768px) 58vw, 90vw"
                      className="object-cover"
                    />
                  </LightboxTrigger>
                </div>
                <figcaption>
                  {image.portfolioConcept ? (
                    <span className="photo-credit">
                      <Copy>{image.alt}</Copy>
                    </span>
                  ) : (
                    <MediaCaption image={image} />
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
      <div className="detail-actions studio-ruled">
        <Link href="/projects" className="studio-inline">
          <Copy>Semua portofolio</Copy>
        </Link>
        <Link
          href={"/consultation?project=" + encodeURIComponent(project.slug)}
          className="studio-action"
        >
          <Copy>Diskusikan kebutuhan ruang</Copy>
        </Link>
      </div>
      {related.length > 0 && (
        <section className="studio-band studio-ruled">
          <h2 className="studio-title mb-8">
            <Copy>Rancangan lain</Copy>
          </h2>
          <div className="entry-grid">
            {related.map((item) => (
              <ProjectCard key={item.id} project={presentProject(item)} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
