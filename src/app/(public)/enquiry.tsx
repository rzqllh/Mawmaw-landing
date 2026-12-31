import { ContactSection } from "@/features/contact";
import { getProjectsSection } from "@/features/projects";
import { getServicesSectionData } from "@/features/services";
import { getSiteSettings } from "@/features/settings";
import { customEditorialText } from "@/data/editorial-copy";
import { furniture } from "@/components/layout/furniture";
import { presentProject } from "@/components/layout/project-copy";
import { serviceKey } from "@/components/layout/reference-photos";
import {
  readContext,
  wizardService,
  type Enquiry,
  type EnquiryQuery,
} from "@/components/layout/enquiry-context";

async function resolveContext(
  query: EnquiryQuery,
): Promise<Enquiry | undefined> {
  const request = readContext(query);
  if (!request) return;
  const { kind, key } = request;
  if (kind === "product") {
    const item = furniture.find((entry) => entry.id === key);
    if (item)
      return {
        kind,
        title: item.name,
        service: "custom-furniture",
        message:
          "Saya ingin meminta penawaran " +
          item.name.toLowerCase() +
          " untuk " +
          item.room.toLowerCase() +
          ". Apa saja ukuran dan pilihan bahan yang perlu saya siapkan?",
      };
  } else if (kind === "project") {
    const result = await getProjectsSection();
    const item =
      result.status === "ready" &&
      result.data.find((entry) => entry.slug === key);
    if (item) return { kind, title: presentProject(item).title };
  } else {
    const services = await getServicesSectionData();
    const item =
      services.status === "ready" &&
      services.data.find((entry) => serviceKey(entry) === key);
    if (item)
      return {
        kind,
        title:
          key === "residential"
            ? "Interior hunian"
            : key === "commercial"
              ? "Interior usaha"
              : item.title,
        service: wizardService(key),
      };
  }
}

export async function EnquiryPage({
  query,
  direct = false,
  title,
  description,
}: {
  query: EnquiryQuery;
  direct?: boolean;
  title: string;
  description: string;
}) {
  const [settings, context] = await Promise.all([
    getSiteSettings(),
    resolveContext(query),
  ]);
  return (
    <ContactSection
      key={context?.kind + "-" + context?.title}
      direct={direct}
      context={context}
      title={
        customEditorialText("contactTitle", settings.contactTitle) || title
      }
      description={
        customEditorialText("contactDesc", settings.contactDesc) || description
      }
    />
  );
}
