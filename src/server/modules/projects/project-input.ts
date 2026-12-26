import { projectSchema,projectUpdateSchema } from "../../../shared/content/admin.schema.ts";

export function parseProjectGallery(raw:FormDataEntryValue|null,allowMissing=false):unknown {
  if(raw===null&&allowMissing)return [];
  if(typeof raw!=="string")throw new Error("Format galeri tidak valid.");
  try{
    const parsed:unknown=JSON.parse(raw);
    if(!Array.isArray(parsed))throw new Error();
    return parsed;
  }catch{throw new Error("Format galeri tidak valid.");}
}
export function parseProjectForm(form:FormData,updating:true):ReturnType<typeof projectUpdateSchema.safeParse>;
export function parseProjectForm(form:FormData,updating:false):ReturnType<typeof projectSchema.safeParse>;
export function parseProjectForm(form:FormData,updating:boolean){
  const gallery=parseProjectGallery(form.get("gallery"),!updating);
  const values={
    title:form.get("title"),slug:form.get("slug"),category:form.get("category"),location:form.get("location"),
    year:form.get("year"),excerpt:form.get("excerpt"),description:form.get("description"),
    coverSrc:form.get("coverSrc"),coverAlt:form.get("coverAlt"),coverBlur:form.get("coverBlur")||null,
    featured:form.get("featured")==="on",status:form.get("status")==="PUBLISHED"?"PUBLISHED":"DRAFT",gallery,
  };
  return updating?projectUpdateSchema.safeParse(values):projectSchema.safeParse(values);
}
