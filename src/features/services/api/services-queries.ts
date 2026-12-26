export { getServices as getPublicServices } from "@/server/modules/catalog";

import { getServices, readCatalogSection } from "@/server/modules/catalog";
export const getServicesSectionData = () => readCatalogSection(getServices);
