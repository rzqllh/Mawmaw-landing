"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { useWizardStore } from "../../stores/use-wizard-store";
import { submitWizardContactForm } from "../../api/contact-actions";
import { createWizardWhatsappHref, wizardContactFormSchema } from "@/shared/contact";

import { WizardProgress } from "./WizardProgress";
import { WizardStep1Service } from "./WizardStep1Service";
import { WizardStep2Space } from "./WizardStep2Space";
import { WizardStep3Style } from "./WizardStep3Style";
import { WizardStep4Budget } from "./WizardStep4Budget";
import { WizardStep5Timeline } from "./WizardStep5Timeline";
import { WizardStep6Location } from "./WizardStep6Location";
import { WizardStep7Summary } from "./WizardStep7Summary";
import type { SiteSetting } from "@/shared/db-types";

export function WizardForm({ settings }: { settings: SiteSetting }) {
  const { step, data, reset, setStep } = useWizardStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    const result = wizardContactFormSchema.safeParse(data);
    if (!result.success) {
      const fields = ["services", "spaceType", "stylePreference", "budgetRange", "timeline", "location"];
      const issue = result.error.issues[0];
      const field = String(issue.path[0]);
      const index = field === "spaceSize" ? 1 : fields.indexOf(field);
      setStep(index < 0 ? 7 : index + 1);
      toast.error(issue.message);
      return;
    }

    setIsSubmitting(true);
    const values = result.data;
    const waUrl = createWizardWhatsappHref(values, settings.phone);

    window.open(waUrl, "_blank", "noopener,noreferrer");

    try {
      const response = await submitWizardContactForm(values);
      
      if (response.success) {
        toast.success("Detail proyek tersimpan.");
        reset();
      } else {
        toast.error(
          response.error ||
            "Detail proyek belum tersimpan. Coba lagi."
        );
      }
    } catch {
      toast.error("Detail proyek belum tersimpan. Coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="contact-form-card relative flex min-h-[400px] w-full flex-col overflow-x-hidden">
      <WizardProgress />
      
      <div className="relative flex-1 pb-4">
        <AnimatePresence mode="wait">
          {step === 1 && <WizardStep1Service key="step1" />}
          {step === 2 && <WizardStep2Space key="step2" />}
          {step === 3 && <WizardStep3Style key="step3" />}
          {step === 4 && <WizardStep4Budget key="step4" />}
          {step === 5 && <WizardStep5Timeline key="step5" />}
          {step === 6 && <WizardStep6Location key="step6" />}
          {step === 7 && <WizardStep7Summary key="step7" onSubmit={handleSubmit} isSubmitting={isSubmitting} />}
        </AnimatePresence>
      </div>
    </div>
  );
}
