import { WizardForm } from "./wizard/WizardForm";
export function ContactWizard(props: React.ComponentProps<typeof WizardForm>) {
  return <WizardForm {...props} />;
}
