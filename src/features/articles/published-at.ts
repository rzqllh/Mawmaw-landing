/** datetime-local is a wall time in the browser, not in the deployment server timezone. */
export function normalizePublishedAt(formData:FormData) {
  const raw=formData.get("publishedAt");
  if(typeof raw!=="string"||!raw.trim())throw new Error("Tanggal terbit wajib diisi.");
  const date=new Date(raw);
  if(!Number.isFinite(date.getTime()))throw new Error("Tanggal terbit tidak valid.");
  formData.set("publishedAt",date.toISOString());
}

export function localPublishedAt(value:Date):string {
  const date=new Date(value);
  if(!Number.isFinite(date.getTime()))return "";
  date.setMinutes(date.getMinutes()-date.getTimezoneOffset());
  return date.toISOString().slice(0,16);
}
