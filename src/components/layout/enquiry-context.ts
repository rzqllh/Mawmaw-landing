const keys = ["product", "project", "service"] as const;
export type EnquiryQuery = Partial<
  Record<(typeof keys)[number], string | string[]>
>;
export type Enquiry = {
  kind: (typeof keys)[number];
  title: string;
  message?: string;
  service?: "interior-design" | "visualization-3d" | "custom-furniture";
};
export function readContext(query: EnquiryQuery) {
  const supplied = keys.filter((k) => query[k] !== undefined);
  if (supplied.length !== 1) return;
  const kind = supplied[0];
  const key = query[kind];
  if (
    typeof key === "string" &&
    key.length <= 160 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key)
  )
    return { kind, key };
}
export function wizardService(key: string) {
  if (key === "desain-interior") return "interior-design";
  if (key === "visualisasi-3d") return "visualization-3d";
}
