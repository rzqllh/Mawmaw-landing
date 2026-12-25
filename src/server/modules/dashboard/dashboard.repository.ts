import { db } from "@/server/db";
export async function getDashboardData() {
  return Promise.all([
      db.project.count(),
      db.article.count(),
      db.contactSubmission.count({ where: { status: "NEW" } }),
      db.project.findMany({
        orderBy: { updatedAt: "desc" },
        take: 3,
        select: {
          id: true,
          title: true,
          category: true,
          updatedAt: true,
          slug: true,
        },
      }),
      db.article.findMany({
        orderBy: { updatedAt: "desc" },
        take: 3,
        select: {
          id: true,
          title: true,
          category: true,
          updatedAt: true,
          slug: true,
        },
      }),
    ]);
}
