"use client";
import { useState } from "react";
import { Copy } from "@/components/layout/language";

import type { Enquiry } from "@/components/layout/enquiry-context";
import { useWizardStore } from "../../stores/use-wizard-store";
import { HouseLine, Armchair, Cube, ChatCircle } from "@phosphor-icons/react";

const servicesList = [
  {
    id: "interior-design",
    title: "Desain Interior",
    icon: HouseLine,
    description: "Perencanaan ruang dan konsep desain menyeluruh",
  },
  {
    id: "custom-furniture",
    title: "Furnitur khusus",
    icon: Armchair,
    description: "Konsep furnitur sesuai fungsi dan ukuran ruang",
  },
  {
    id: "visualization-3d",
    title: "Gambar Kerja & Visualisasi 3D",
    icon: Cube,
    description: "Gambar kerja 2D dan visualisasi sebelum pelaksanaan",
  },
  {
    id: "belum-yakin",
    title: "Belum menentukan layanan",
    icon: ChatCircle,
    description: "Ceritakan kebutuhan di catatan sebelum dikirim",
  },
] as const;

export function WizardStep1Service({
  initial,
}: {
  initial?: Enquiry["service"];
}) {
  const { data, updateData, nextStep } = useWizardStore();
  const [touched, setTouched] = useState(false);
  const selected =
    initial && !data.services?.length && !data.spaceType && !touched
      ? [initial]
      : data.services || [];
  type ServiceId = (typeof servicesList)[number]["id"];

  const toggleService = (id: ServiceId) => {
    setTouched(true);
    if (id === "belum-yakin") {
      updateData({ services: selected.includes(id) ? [] : [id] });
      return;
    }

    let newSelected = [...selected].filter(
      (s) => s !== "keduanya" && s !== "belum-yakin",
    );
    if (newSelected.includes(id)) {
      newSelected = newSelected.filter((s) => s !== id);
    } else {
      newSelected.push(id);
    }
    updateData({ services: newSelected });
  };

  const isValid = selected.length > 0;

  return (
    <div className="editorial-enter space-y-5 sm:space-y-6">
      <div>
        <h2
          tabIndex={-1}
          id="wizard-step-1-title"
          className="mb-1 font-serif text-xl sm:text-2xl md:text-3xl font-normal text-white"
        >
          <Copy>Layanan yang Anda butuhkan</Copy>
        </h2>
        <p className="text-xs sm:text-sm font-sans text-white/70">
          <Copy>Pilih satu atau beberapa layanan untuk proyek Anda.</Copy>
        </p>
      </div>

      <div
        className="service-options"
        role="group"
        aria-labelledby="wizard-step-1-title"
      >
        {servicesList.map((service) => {
          const isSelected = selected.includes(service.id);
          const Icon = service.icon;

          return (
            <button
              key={service.id}
              type="button"
              onClick={() => toggleService(service.id)}
              aria-pressed={isSelected}
              className={`min-h-11 border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950 ${
                isSelected
                  ? "border-gold-300 bg-gold-500/10 text-gold-200"
                  : "border-white/20 bg-white/[0.06] text-white hover:border-white/40"
              }`}
            >
              <Icon aria-hidden size={24} />
              <span>
                <strong className="block font-semibold">
                  <Copy>{service.title}</Copy>
                </strong>
                <span className="text-sm text-white/85">
                  <Copy>{service.description}</Copy>
                </span>
              </span>
              <span aria-hidden>{isSelected ? "✓" : "+"}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-4 pt-4">
        <span className="text-sm">
          {!isValid && <Copy>Pilih layanan untuk melanjutkan.</Copy>}
        </span>
        <button
          type="button"
          disabled={!isValid}
          onClick={() => {
            updateData({ services: selected });
            nextStep();
          }}
          className="min-h-11 rounded-md bg-gold-200 px-8 py-3 font-sans font-semibold text-forest-950 transition-colors hover:bg-gold-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Copy>Lanjut</Copy>
        </button>
      </div>
    </div>
  );
}
