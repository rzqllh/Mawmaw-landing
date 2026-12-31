"use client";
import { Copy, useCopy } from "@/components/layout/language";

import { useState, type FormEvent } from "react";
import {
  CircleNotch,
  PaperPlaneRight,
  PencilSimple,
} from "@phosphor-icons/react";
import { useWizardStore } from "../../stores/use-wizard-store";
import { getWizardLabel } from "@/shared/contact";
import { step7Schema } from "@/shared/contact";

export function WizardStep7Summary({
  notes,
  onSubmit,
  isSubmitting,
}: {
  notes?: string;
  onSubmit: () => void;
  isSubmitting: boolean;
}) {
  const translate = useCopy();
  const { data, updateData, prevStep, setStep } = useWizardStore();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const recap = [
    {
      step: 1,
      label: "Layanan",
      value:
        data.services
          ?.map((id) =>
            translate(
              id === "interior-design"
                ? "Desain Interior"
                : id === "custom-furniture"
                  ? "Furnitur khusus"
                  : getWizardLabel(id),
            ),
          )
          .join(", ") || "Belum dipilih",
    },
    {
      step: 2,
      label: "Ruang",
      value: `${getWizardLabel(data.spaceType || "")} · ${getWizardLabel(data.spaceSize || "")}`,
    },
    {
      step: 3,
      label: "Gaya",
      value: getWizardLabel(data.stylePreference || ""),
    },
    {
      step: 4,
      label: "Anggaran",
      value: getWizardLabel(data.budgetRange || ""),
    },
    {
      step: 5,
      label: "Target waktu",
      value: getWizardLabel(data.timeline || ""),
    },
    {
      step: 6,
      label: "Lokasi",
      value:
        data.location === "lainnya"
          ? data.locationDetail || "Area lain"
          : getWizardLabel(data.location || ""),
    },
  ];

  const validateAndSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = step7Schema.safeParse({
      name: data.name || "",
      phone: data.phone || "",
      email: data.email || "",
      notes: notes || "",
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        if (issue.path[0]) {
          fieldErrors[issue.path[0].toString()] = issue.message;
        }
      });
      setErrors(fieldErrors);
      const field = Object.keys(fieldErrors)[0];
      if (field)
        event.currentTarget
          .querySelector<HTMLElement>(`[name="${field}"]`)
          ?.focus();
      return;
    }

    setErrors({});
    onSubmit();
  };

  const inputClassName =
    "w-full rounded-lg border border-white/20 bg-white/[0.07] px-4 py-3 font-sans text-white outline-none transition-colors placeholder:text-white/55 focus:border-gold-300 focus:ring-2 focus:ring-gold-300/30";

  return (
    <div className="editorial-enter space-y-5 sm:space-y-6">
      <div>
        <h2
          tabIndex={-1}
          className="mb-1 font-serif text-xl sm:text-2xl md:text-3xl font-normal text-white"
        >
          <Copy>Periksa detail proyek</Copy>
        </h2>
        <p className="text-xs sm:text-sm font-sans text-white/70">
          <Copy>
            Periksa detail sebelum dikirim. Jika tersedia, Anda dapat memilih
            untuk melanjutkan melalui WhatsApp setelah permintaan tersimpan.
          </Copy>
        </p>
      </div>

      <dl className="divide-y divide-white/10 border-y border-white/10">
        {recap.map((item) => (
          <div
            key={item.step}
            className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-4"
          >
            <div className="min-w-0">
              <dt className="mb-1 font-sans text-xs font-medium uppercase tracking-[0.12em] text-white/60">
                <Copy>{item.label}</Copy>
              </dt>
              <dd className="break-words font-sans text-sm text-white">
                {item.step === 6 && data.location === "lainnya" ? (
                  item.value
                ) : (
                  <Copy>{item.value}</Copy>
                )}
              </dd>
            </div>
            <button
              type="button"
              onClick={() => setStep(item.step)}
              disabled={isSubmitting}
              className="inline-flex min-h-11 items-center gap-2 self-center rounded-md px-2 font-sans text-sm font-medium text-gold-200 transition-colors hover:text-gold-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300"
              aria-label={`${translate("Ubah")} ${translate(item.label).toLowerCase()}`}
            >
              <PencilSimple aria-hidden="true" className="size-4" />
              <Copy>Ubah</Copy>
            </button>
          </div>
        ))}
      </dl>

      <form className="space-y-5" onSubmit={validateAndSubmit} noValidate>
        <div className="space-y-2">
          <label
            htmlFor="wizard-name"
            className="font-sans text-sm font-medium text-white"
          >
            <Copy>Nama lengkap</Copy> <span aria-hidden="true">*</span>
          </label>
          <input
            id="wizard-name"
            maxLength={100}
            name="name"
            type="text"
            autoComplete="name"
            value={data.name || ""}
            onChange={(event) => updateData({ name: event.target.value })}
            className={`${inputClassName} ${errors.name ? "border-red-300" : ""}`}
            placeholder={translate("Nama lengkap")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "wizard-name-error" : undefined}
          />
          {errors.name && (
            <p
              id="wizard-name-error"
              role="alert"
              className="font-sans text-xs text-red-300"
            >
              <Copy>{errors.name}</Copy>
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="wizard-phone"
            className="font-sans text-sm font-medium text-white"
          >
            <Copy>Nomor WhatsApp</Copy> <span aria-hidden="true">*</span>
          </label>
          <input
            id="wizard-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={data.phone || ""}
            onChange={(event) => updateData({ phone: event.target.value })}
            className={`${inputClassName} ${errors.phone ? "border-red-300" : ""}`}
            placeholder={translate("0812 3456 7890")}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "wizard-phone-error" : undefined}
          />
          {errors.phone && (
            <p
              id="wizard-phone-error"
              role="alert"
              className="font-sans text-xs text-red-300"
            >
              <Copy>{errors.phone}</Copy>
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="wizard-email"
            className="font-sans text-sm font-medium text-white"
          >
            <Copy>Email</Copy>{" "}
            <span className="font-normal text-white/60">
              <Copy>(opsional)</Copy>
            </span>
          </label>
          <input
            id="wizard-email"
            name="email"
            type="email"
            autoComplete="email"
            value={data.email || ""}
            onChange={(event) => updateData({ email: event.target.value })}
            className={`${inputClassName} ${errors.email ? "border-red-300" : ""}`}
            placeholder={translate("nama@contoh.com")}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "wizard-email-error" : undefined}
          />
          {errors.email && (
            <p
              id="wizard-email-error"
              role="alert"
              className="font-sans text-xs text-red-300"
            >
              <Copy>{errors.email}</Copy>
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="wizard-notes"
            className="font-sans text-sm font-medium text-white"
          >
            <Copy>Catatan</Copy>{" "}
            <span className="font-normal text-white/60">
              <Copy>(opsional)</Copy>
            </span>
          </label>
          <textarea
            id="wizard-notes"
            maxLength={500}
            name="notes"
            value={notes || ""}
            onChange={(event) => updateData({ notes: event.target.value })}
            rows={4}
            className={`${inputClassName} resize-y ${errors.notes ? "border-red-300" : ""}`}
            placeholder={translate(
              "Kebutuhan khusus atau detail lain yang perlu kami ketahui",
            )}
            aria-invalid={Boolean(errors.notes)}
            aria-describedby={errors.notes ? "wizard-notes-error" : undefined}
          />
          {errors.notes && (
            <p
              id="wizard-notes-error"
              role="alert"
              className="font-sans text-xs text-red-300"
            >
              <Copy>{errors.notes}</Copy>
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={prevStep}
            disabled={isSubmitting}
            className="min-h-11 rounded-md px-6 py-3 font-sans font-medium text-white/70 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 disabled:opacity-50"
          >
            <Copy>Kembali</Copy>
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-gold-200 px-6 py-3 font-sans font-semibold text-forest-950 transition-colors hover:bg-gold-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950 disabled:cursor-wait disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <CircleNotch
                  aria-hidden="true"
                  className="size-5 animate-spin"
                  weight="bold"
                />
                <Copy>Menyimpan…</Copy>
              </>
            ) : (
              <>
                <Copy>Kirim detail proyek</Copy>
                <PaperPlaneRight
                  aria-hidden="true"
                  className="size-5"
                  weight="bold"
                />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
