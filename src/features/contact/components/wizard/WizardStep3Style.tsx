"use client";
import { Copy } from "@/components/layout/language";

import { useWizardStore } from "../../stores/use-wizard-store";

const styleOptions = [
  { id: "modern", label: "Modern minimalis", description: "Garis sederhana dan warna tenang.", colors: ["#d9d6ce", "#b6ada0", "#4b5049"] },
  { id: "japandi", label: "Japandi", description: "Kayu alami dan tekstur lembut.", colors: ["#e4d8c2", "#b98d62", "#6b6858"] },
  { id: "klasik", label: "Klasik", description: "Proporsi seimbang dan detail dekoratif.", colors: ["#e4ded0", "#96764d", "#59453b"] },
  { id: "industrial", label: "Industrial", description: "Material terekspos dan nuansa tegas.", colors: ["#b3ad9f", "#8a5943", "#454948"] },
  { id: "kontemporer", label: "Kontemporer", description: "Bentuk yang fleksibel dan kontras material.", colors: ["#d1c8bd", "#657268", "#594e44"] },
] as const;

export function WizardStep3Style() {
  const { data, updateData, nextStep, prevStep } = useWizardStore();

  const isValid = !!data.stylePreference;

  return (
    <div className="editorial-enter space-y-5 sm:space-y-6"
    >
      <div>
        <h2 tabIndex={-1} id="wizard-step-3-title" className="mb-1 font-serif text-xl sm:text-2xl md:text-3xl font-normal text-white"><Copy>Preferensi gaya</Copy></h2>
        <p className="text-xs sm:text-sm font-sans text-white/70"><Copy>Pilih gaya yang paling dekat dengan suasana yang Anda inginkan.</Copy></p>
      </div>

      <div className="grid grid-cols-2 gap-4" role="group" aria-labelledby="wizard-step-3-title">
        {styleOptions.map((style) => {
          const isSelected = data.stylePreference === style.id;
          return (
            <button
              key={style.id}
              type="button"
              onClick={() => updateData({ stylePreference: style.id })}
              aria-pressed={isSelected}
              className={`flex min-h-28 flex-col justify-start gap-2 rounded-md border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950 ${isSelected ? "border-gold-300 bg-gold-500/10" : "border-white/30 bg-white/[0.06] hover:border-white/55"}`}
            >
              <span className="flex h-5 w-full gap-px" aria-hidden="true">
                {style.colors.map(color => <span key={color} className="flex-1" style={{ backgroundColor: color }} />)}
              </span>
              <span className="font-sans font-medium text-white"><Copy>{style.label}</Copy></span>
              <span className="text-xs leading-relaxed text-white/80"><Copy>{style.description}</Copy></span>
            </button>
          );
        })}
        <button type="button" aria-pressed={data.stylePreference === "gaya-belum-tahu"} onClick={() => updateData({stylePreference:"gaya-belum-tahu"})} className={`col-span-2 min-h-11 rounded-lg border px-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-gold-300 ${data.stylePreference === "gaya-belum-tahu" ? "border-gold-300 bg-gold-500/10 text-gold-200" : "border-white/20 text-white/85"}`}><Copy>Belum menentukan gaya</Copy></button>
      </div>
      <p className="text-xs text-white/75"><Copy>Contoh palet saja, bukan pilihan material final.</Copy></p>

      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={prevStep}
          className="min-h-11 rounded-md px-6 py-3 font-sans font-medium text-white/70 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300"
        >
          <Copy>Kembali</Copy>
        </button>
        <button
          type="button"
          disabled={!isValid}
          onClick={nextStep}
          className="min-h-11 rounded-md bg-gold-200 px-8 py-3 font-sans font-semibold text-forest-950 transition-colors hover:bg-gold-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Copy>Lanjut</Copy>
        </button>
      </div>
    </div>
  );
}
