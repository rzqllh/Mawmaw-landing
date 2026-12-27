import { ProjectCard, getProjectBySlug, getRelatedProjects, getPublishedProjects } from "@/features/projects";
import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import { ArrowRight, CaretLeft } from "@phosphor-icons/react/dist/ssr";
import { PhotoCredit } from "@/components/ui/photo-credit";
import { MarkdownContent } from "@/components/ui/markdown-content";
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

  const related = await getRelatedProjects(project.slug, project.category);
  const cover = project.coverImage;
  const images = [cover, ...project.gallery].filter((image, i, all) =>
    all.findIndex(other => other.src === image.src) === i);
  const concept = cover.portfolioConcept;
  const coverPhoto = (
    <Image src={cover.src} alt={cover.alt} fill preload
      sizes="(min-width: 1376px) 1250px, 90vw" className="object-cover"
      placeholder={cover.blurDataURL ? "blur" : "empty"} blurDataURL={cover.blurDataURL} />
  );

  return (
    <article className="section-container detail-page">
      <header>
        <Link href="/projects" className="studio-inline"><CaretLeft aria-hidden size={16} />Portofolio desain</Link>
        <p className="entry-meta">
          {[concept && "Konsep desain", project.category, project.location, project.year].filter(Boolean).join(" · ")}
        </p>
        <h1 className="display-title">{project.title}</h1>
        <p className="catalog-description">{project.excerpt}</p>
        <figure className="detail-cover">
          <ViewTransition name={"project-cover-" + project.slug} default="none" share="editorial-morph">
            <div className="studio-image">
              {images.length > 1 ? <LightboxTrigger images={images}>{coverPhoto}</LightboxTrigger> : coverPhoto}
            </div>
          </ViewTransition>
          <figcaption><PhotoCredit image={cover} /></figcaption>
        </figure>
      </header>
      <section className="studio-band detail-description">
        <h2 className="studio-title">{concept ? "Pendekatan desain" : "Tentang rancangan"}</h2>
        <div>
          <MarkdownContent content={project.description} title={project.title} variant="project" />
          {project.scope.length > 0 && (
            <div className="mt-6 border-t border-forest-900/20 pt-5">
              <h3 className="studio-subtitle">Lingkup desain</h3>
              <ul className="mt-3 list-disc space-y-1 pl-6 text-text-secondary marker:text-gold-700">
                {project.scope.map((item, index) => <li key={index}>{item}</li>)}
              </ul>
            </div>
          )}
        </div>
      </section>
      {images.length > 1 && (
        <section aria-labelledby="gallery-title" className="studio-band studio-ruled">
          <h2 id="gallery-title" className="studio-title mb-7">Galeri</h2>
          <div className="entry-grid">
            {images.slice(1).map((image, i) => (
              <figure key={image.src}>
                <div className="studio-image aspect-[4/3]">
                  <LightboxTrigger images={images} initialIndex={i + 1}>
                    <Image src={image.src} alt={image.alt} fill
                      sizes="(min-width: 1024px) 30vw, (min-width: 768px) 44vw, 90vw" className="object-cover" />
                  </LightboxTrigger>
                </div>
                <figcaption><PhotoCredit image={image} /></figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
      {related.length > 0 && (
        <section className="studio-band studio-ruled">
          <h2 className="studio-title mb-8">Rancangan lain</h2>
          <div className="entry-grid">
            {related.map(item => <ProjectCard key={item.id} project={item} />)}
          </div>
        </section>
      )}
      <div className="detail-actions studio-ruled">
        <Link href="/projects" className="studio-inline">Semua portofolio</Link>
        <Link href="/#kontak" className="studio-action">Diskusikan kebutuhan ruang <ArrowRight aria-hidden size={18} /></Link>
      </div>
    </article>
  );
}
