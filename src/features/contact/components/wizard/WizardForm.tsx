"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle, WhatsappLogo } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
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
import { normalizeStudioPhone } from "@/lib/whatsapp";
import type { SiteSetting } from "@/shared/db-types";

export function WizardForm({ settings }: { settings: SiteSetting }) {
  const { step, data, reset, setStep } = useWizardStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completed, setCompleted] = useState<{whatsappHref: string | null} | null>(null);
  const [submissionError, setSubmissionError] = useState("");
  const pending = useRef(false);
  const previousView = useRef(step);
  const stepRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const view = completed ? 8 : step;
    if (previousView.current !== view) {
      const heading = stepRef.current?.querySelector<HTMLElement>("h2");
      if (heading) {
        heading.focus({preventScroll:true});
        const top = document.querySelector("[data-site-header]")?.getBoundingClientRect().bottom ?? 0;
        const rect = heading.getBoundingClientRect();
        if (rect.top < top + 12 || rect.bottom > window.innerHeight - 12) {
          window.scrollTo({top:Math.max(0,window.scrollY + rect.top - top - 16),behavior:"instant"});
        }
      }
      previousView.current = view;
    }
  }, [step, completed]);

  const handleSubmit = async () => {
    if (pending.current || completed) return;
    const result = wizardContactFormSchema.safeParse(data);
    if (!result.success) {
      const fields = ["services", "spaceType", "stylePreference", "budgetRange", "timeline", "location"];
      const issue = result.error.issues[0];
      const field = String(issue.path[0]);
      const index = field === "spaceSize" ? 1 : field === "locationDetail" ? 5 : fields.indexOf(field);
      setStep(index < 0 ? 7 : index + 1);
      toast.error(issue.message);
      return;
    }

    pending.current = true;
    setIsSubmitting(true);
    setSubmissionError("");
    try {
      const response = await submitWizardContactForm(result.data);
      if (!response.success) {
        setSubmissionError(response.error || "Detail proyek belum tersimpan. Coba lagi.");
        return;
      }
      const phone = normalizeStudioPhone(settings.phone);
      const whatsappHref = phone
        ? createWizardWhatsappHref(result.data, phone)
        : null;
      setCompleted({ whatsappHref });
      reset();
    } catch {
      setSubmissionError("Detail proyek belum tersimpan. Coba lagi.");
    } finally {
      pending.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="contact-form-card relative flex w-full flex-col" ref={stepRef}>
      {completed ? (
        <div className="space-y-4 rounded-xl border border-white/20 p-5 sm:p-7">
          <CheckCircle aria-hidden="true" className="size-9 text-gold-300" weight="regular" />
          <h2 tabIndex={-1} className="font-serif text-2xl text-white">Detail proyek tersimpan</h2>
          <p role="status" className="text-sm leading-relaxed text-text-inverse/85">Tim kami akan menghubungi Anda. Jika ingin, lanjutkan percakapan melalui WhatsApp; pesan tidak terkirim otomatis.</p>
          <div className="flex flex-wrap gap-3">
            {completed.whatsappHref && (
              <Button asChild variant="gold">
                <a href={completed.whatsappHref} target="_blank" rel="noopener noreferrer">
                  <WhatsappLogo aria-hidden="true" /> Lanjut ke WhatsApp
                </a>
              </Button>
            )}
            <Button variant="darkOutline" onClick={() => { setCompleted(null); setSubmissionError(""); }}>Konsultasi lain</Button>
          </div>
        </div>
      ) : (
        <>
          <WizardProgress />
          <div className="relative flex-1 pb-4">
            {step === 1 && <WizardStep1Service key="step1" />}
            {step === 2 && <WizardStep2Space key="step2" />}
            {step === 3 && <WizardStep3Style key="step3" />}
            {step === 4 && <WizardStep4Budget key="step4" />}
            {step === 5 && <WizardStep5Timeline key="step5" />}
            {step === 6 && <WizardStep6Location key="step6" />}
            {step === 7 && <WizardStep7Summary key="step7" onSubmit={handleSubmit} isSubmitting={isSubmitting} />}
            {submissionError && <p role="alert" className="mt-3 rounded-md border border-red-300/60 p-3 text-sm text-red-200">{submissionError}</p>}
          </div>
        </>
      )}
    </div>
  );
}
