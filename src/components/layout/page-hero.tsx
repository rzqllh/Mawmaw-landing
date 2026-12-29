import type { ReactNode } from "react";

type PageHeroProps = { label?: string; title: string; description?: string; children?: ReactNode };

export function PageHero({ label, title, description, children }: PageHeroProps) {
  return (
    <header className="section-container catalog-intro">
      {label && <p className="studio-label">{label}</p>}
      <h1 className="display-title">{title}</h1>
      {description && <p className="catalog-description">{description}</p>}
      {children}
    </header>
  );
}
