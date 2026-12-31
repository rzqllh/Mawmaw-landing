"use client";
import { Copy, useCopy } from "@/components/layout/language";

import { useWizardStore } from "../../stores/use-wizard-store";

export function WizardProgress() {
  const translate = useCopy();
  const { step } = useWizardStore();
  const totalSteps = 7;
  return (
    <div className="mb-5 sm:mb-6">
      <p
        aria-live="polite"
        className="mb-2 text-xs font-medium text-text-inverse/85"
      >
        <Copy>Langkah</Copy> {step} <Copy>dari</Copy> {totalSteps}
      </p>
      <div
        className="flex items-center gap-1.5 sm:gap-2"
        role="progressbar"
        aria-label={translate("Progres konsultasi")}
        aria-valuemin={1}
        aria-valuemax={totalSteps}
        aria-valuenow={step}
        aria-valuetext={`${translate("Langkah")} ${step} ${translate("dari")} ${totalSteps}`}
      >
        {Array.from({ length: totalSteps }).map((_, index) => {
          const stepNum = index + 1;
          const isActive = stepNum === step;
          const isCompleted = stepNum < step;

          return (
            <div
              key={stepNum}
              className="flex-1 h-1 sm:h-1.5 rounded-full bg-white/15 overflow-hidden relative"
            >
              <div
                className="wizard-progress-fill absolute inset-0 origin-left rounded-full bg-gold-500"
                data-filled={isActive || isCompleted}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
