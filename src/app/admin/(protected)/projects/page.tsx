import { listAdminProjects, ProjectOrderingList } from "@/features/projects";
import Link from "next/link";
import { Plus, FolderOpen } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/admin/ui/admin-page-header";

export const metadata = {
  title: "Kelola Proyek - Admin",
};

export default async function AdminProjectsPage() {
  const projects = await listAdminProjects();

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-4xl">
      <AdminPageHeader
        title="Kelola Proyek"
        description="Koleksi portfolio interior. Tulis dan publikasikan karya terbaru Anda."
        action={
          <Button asChild variant="primary" radius="md">
            <Link href="/admin/projects/new">
              <Plus weight="bold" className="w-4 h-4 mr-2" />
              Proyek Baru
            </Link>
          </Button>
        }
      />

      {projects.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-forest-900/15 rounded-2xl bg-forest-900/[0.02]">
          <div className="flex flex-col items-center justify-center text-text-muted">
            <FolderOpen weight="duotone" className="w-12 h-12 mb-4 opacity-40" />
            <p className="text-base font-semibold text-forest-900/70">Belum ada proyek.</p>
            <p className="text-sm mt-1">Mulai tulis cerita untuk proyek pertama Anda.</p>
            <Button asChild variant="outline" size="sm" className="mt-6"><Link href="/admin/projects/new">Buat proyek</Link></Button>
          </div>
        </div>
      ) : (
        <ProjectOrderingList items={projects.map(({id,title,slug,excerpt,coverSrc,category,year,createdAt,featured,status})=>({id,title,slug,excerpt,coverSrc,category,year,createdAt,featured,status}))} />
      )}
    </div>
  );
}
