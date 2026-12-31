import { Copy } from "@/components/layout/language";
import type { ReactNode } from "react";

type PageHeroProps = { label?: string; title: string; description?: string; children?: ReactNode };

export function PageHero({ label, title, description, children }: PageHeroProps) {
  return (
    <header className="section-container catalog-intro">
      {label && <p className="studio-label"><Copy>{label}</Copy></p>}
      <div className="catalog-heading">
        <h1 className="display-title"><Copy>{title}</Copy></h1>
        {description && <p className="catalog-description"><Copy>{description}</Copy></p>}
      </div>
      {children}
    </header>
  );
}
