import { WizardForm } from "./wizard/WizardForm";
import type { SiteSetting } from "@/shared/db-types";

export function ContactWizard({ settings }: { settings: SiteSetting }) {
  return <WizardForm settings={settings} />;
}
