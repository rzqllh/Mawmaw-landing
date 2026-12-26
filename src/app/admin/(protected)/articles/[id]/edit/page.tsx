import { getAdminArticle, EditArticleForm } from "@/features/articles";
import { notFound } from "next/navigation";

export const metadata = {
  title: "Edit Artikel - Admin",
};

export default async function EditArticlePage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const article = await getAdminArticle(params.id);

  if (!article) {
    notFound();
  }

  return <EditArticleForm article={article} />;
}
