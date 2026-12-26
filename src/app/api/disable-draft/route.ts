import { disableDraft } from "@/server/modules/draft";
export async function GET(request: Request) { return disableDraft(request); }
