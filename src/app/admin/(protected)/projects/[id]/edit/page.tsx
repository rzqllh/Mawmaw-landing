import { getAdminProject, EditProjectForm } from "@/features/projects";
import { notFound } from "next/navigation";

export const metadata = {
  title: "Edit Proyek - Admin",
};

export default async function EditProjectPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const project = await getAdminProject(params.id);

  if (!project) {
    notFound();
  }

  return <EditProjectForm project={project} />;
}
