import { enableDraft } from "@/server/modules/draft";
export async function GET(request: Request) { return enableDraft(request); }
