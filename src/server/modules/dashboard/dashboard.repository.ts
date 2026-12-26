import { db } from "@/server/db";
export async function getDashboardData() {
  const { Project, Article, ContactSubmission } = db().orm.public;
  return Promise.all([
    Project.aggregate(agg => ({ total: agg.count() })).then(row => Number(row.total)),
    Article.aggregate(agg => ({ total: agg.count() })).then(row => Number(row.total)),
    ContactSubmission.where({ status: "NEW" }).aggregate(agg => ({ total: agg.count() })).then(row => Number(row.total)),
    Project.orderBy(row => row.updatedAt.desc()).limit(3).select("id", "title", "category", "updatedAt", "slug").all(),
    Article.orderBy(row => row.updatedAt.desc()).limit(3).select("id", "title", "category", "updatedAt", "slug").all(),
  ] as const);
}
