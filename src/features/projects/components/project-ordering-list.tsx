"use client";

import { SortableList } from "@/features/ordering";
import { DataGridItem } from "@/components/admin/ui/data-grid";
import { DeleteConfirm } from "@/components/admin/ui/delete-confirm";
import { deleteProject, previewProject } from "../api/projects-actions";
import type { Project } from "@/shared/db-types";

export type ProjectOrderItem = Pick<Project,"id"|"title"|"slug"|"excerpt"|"coverSrc"|"category"|"year"|"createdAt"|"featured"|"status">;

export function ProjectOrderingList({ items }: { items: ProjectOrderItem[] }) {
  return (
    <SortableList items={items} model="Project" renderItem={(project,reorderAction) => (
      <DataGridItem id={project.id} title={project.title} excerpt={project.excerpt || ""} coverSrc={project.coverSrc}
        editUrl={`/admin/projects/${project.id}/edit`}
        viewUrl={project.status === "PUBLISHED" ? `/projects/${project.slug}` : undefined}
        previewAction={project.status === "DRAFT" ? (
          <form action={previewProject.bind(null,project.slug)}>
            <button type="submit" className="min-h-11 rounded-md px-3 text-sm font-medium text-gold-700 hover:bg-gold-500/10">Pratinjau</button>
          </form>
        ) : undefined}
        statusBadge={<span className={`rounded-md border px-2 py-1 text-xs font-medium ${project.status==="DRAFT"?"border-forest-900/15 bg-forest-50 text-text-secondary":"border-green-200 bg-green-50 text-green-800"}`}>{project.status==="DRAFT"?"Draf":"Terbit"}</span>}
        subtitle={<><span>{project.category}</span><span>{project.year || new Date(project.createdAt).getFullYear()}</span>{project.featured && <span className="text-gold-700">Unggulan</span>}</>}
        deleteAction={<DeleteConfirm itemTitle={project.title} action={deleteProject.bind(null,project.id)} />}
        reorderAction={reorderAction}
      />
    )} />
  );
}
