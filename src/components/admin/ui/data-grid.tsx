"use client";

import React from "react";
import Link from "next/link";
import { PencilSimple, ArrowUpRight, Image as ImageIcon } from "@phosphor-icons/react";

export interface DataGridItemProps {
  id: string;
  title: string;
  subtitle?: React.ReactNode;
  excerpt?: string;
  coverSrc?: string | null;
  editUrl: string;
  viewUrl?: string;
  previewAction?: React.ReactNode;
  statusBadge?: React.ReactNode;
  onDelete?: () => void;
  deleteAction?: React.ReactNode;
  reorderAction?: React.ReactNode;
}

export function DataGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-6">
      {children}
    </div>
  );
}

export function DataGridItem({
  title,
  subtitle,
  excerpt,
  coverSrc,
  editUrl,
  viewUrl,
  previewAction,
  statusBadge,
  deleteAction,
  reorderAction
}: DataGridItemProps) {
  return (
    <div className="group admin-solid-surface flex flex-col sm:flex-row gap-6 p-5 transition-all hover:border-forest-900/20 hover:shadow-lg hover:-translate-y-0.5">
      {/* Thumbnail */}
      <div className="shrink-0 w-full sm:w-56 h-36 bg-forest-900/5 rounded-xl overflow-hidden border border-forest-900/10 relative flex items-center justify-center">
        {coverSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img 
            src={coverSrc} 
            alt={title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <ImageIcon weight="duotone" className="w-10 h-10 text-forest-900/20" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col min-w-0 py-1">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-start gap-2">
              <h2 className="break-words text-xl font-serif font-semibold text-forest-900 leading-tight">
                {title}
              </h2>
              {statusBadge}
            </div>
            {subtitle && (
              <div className="flex flex-wrap items-center gap-2 mt-2 text-xs font-bold uppercase tracking-wider text-text-muted">
                {subtitle}
              </div>
            )}
          </div>
        </div>

        <p className="mt-3 text-sm text-forest-900/70 leading-relaxed line-clamp-2">
          {excerpt || "Tidak ada ringkasan."}
        </p>

        {/* Actions */}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          <Link 
            href={editUrl}
            className="min-h-11 text-sm font-medium text-forest-900 bg-surface border border-forest-900/10 hover:bg-forest-900/5 px-4 py-2 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-700 flex items-center gap-2 shadow-sm"
          >
            <PencilSimple weight="bold" className="w-4 h-4" />
            Edit
          </Link>
          {previewAction}
          {viewUrl && !previewAction && (
            <Link 
              href={viewUrl}
              target="_blank" rel="noopener noreferrer"
              className="min-h-11 text-sm font-medium text-text-secondary hover:text-forest-900 hover:bg-forest-900/5 px-4 py-2 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-700 flex items-center gap-2"
            >
              <ArrowUpRight weight="bold" className="w-4 h-4" />
              Lihat Web
            </Link>
          )}
          <div className="flex-1" />
          {deleteAction}
        </div>
        {reorderAction && <div className="mt-3 border-t border-forest-900/10 pt-2">{reorderAction}</div>}
      </div>
    </div>
  );
}
