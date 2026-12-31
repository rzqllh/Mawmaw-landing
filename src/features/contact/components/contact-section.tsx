"use client";
import { Copy, useCopy } from "@/components/layout/language";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { submitContactForm } from "../api/contact-actions";

import type { Enquiry } from "@/components/layout/enquiry-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { contactContent } from "@/data/public-content";
import { cn } from "@/lib/utils";
import { contactFormSchema, type ContactFormValues } from "@/shared/contact";
import type { SiteSetting } from "@/shared/db-types";
import { ContactWizard } from "./contact-wizard";
import Link from "next/link";

const defaultValues: ContactFormValues = {
  name: "",
  email: "",
  projectType: "",
  location: "",
  message: "",
};

type ContactSectionProps = {
  title: SiteSetting["contactTitle"];
  description: SiteSetting["contactDesc"];
  direct?: boolean;
  context?: Enquiry;
  inquiry?: string;
};

export function ContactSection({
  title,
  description,
  direct,
  context,
  inquiry: messageTemplate,
}: ContactSectionProps) {
  const translate = useCopy();
  const inquiry = messageTemplate
    ? translate(messageTemplate)
    : context &&
      (context.message
        ? translate(context.message)
        : context.kind === "project"
          ? translate("Saya ingin membahas rancangan serupa dengan") +
            " “" +
            translate(context.title) +
            "”."
          : translate("Saya ingin berkonsultasi tentang") +
            " " +
            translate(context.title) +
            "."
      ).slice(0, 500);
  const formId = useId();
  const pending = useRef(false);
  const [mode, setMode] = useState<"form" | "wizard">(
    direct ? "form" : "wizard",
  );
  const [message, setMessage] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const {
    getValues,
    getFieldState,
    setValue,
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: inquiry
      ? { ...defaultValues, message: inquiry }
      : defaultValues,
  });

  const previousDraft = useRef(inquiry);
  useEffect(() => {
    if (!inquiry) return;
    const draft = inquiry;
    if (
      !getFieldState("message").isDirty &&
      getValues("message") === previousDraft.current
    )
      setValue("message", draft);
    previousDraft.current = draft;
  }, [inquiry, getFieldState, getValues, setValue]);

  async function onSubmit(values: ContactFormValues) {
    if (pending.current) return;
    pending.current = true;
    setMessage(null);
    try {
      const formData = new FormData();
      Object.entries(values).forEach(([key, val]) => {
        if (val) formData.append(key, val);
      });

      const result = await submitContactForm(formData);
      if (!result.success) {
        setMessage({
          kind: "error",
          text: result.error || "Detail proyek belum terkirim. Coba lagi.",
        });
        return;
      }
      setMessage({
        kind: "success",
        text: "Permintaan konsultasi tersimpan. Studio dapat menindaklanjuti melalui email Anda.",
      });
      reset(defaultValues);
    } catch {
      setMessage({
        kind: "error",
        text: "Detail proyek belum terkirim. Silakan coba lagi.",
      });
    } finally {
      pending.current = false;
    }
  }

  function onInvalid() {
    toast.error(translate("Mohon periksa kembali data yang Anda isi."));
  }

  return (
    <section
      id="kontak"
      aria-labelledby="contact-title"
      className="enquiry-page"
    >
      <div className="section-container">
        <div className="studio-contact">
          <div>
            <h1 id="contact-title" className="display-title">
              <Copy>
                {context?.kind === "product"
                  ? "Minta penawaran furnitur"
                  : title}
              </Copy>
            </h1>
            <p className="lead">
              <Copy>
                {context?.kind === "product"
                  ? "Tambahkan perkiraan ukuran dan bahan yang Anda suka. Jika belum tahu, cukup ceritakan apa yang perlu ditampung."
                  : description}
              </Copy>
            </p>
            {context && (
              <p className="enquiry-subject">
                <Copy>
                  {context.kind === "product"
                    ? "Furnitur"
                    : context.kind === "project"
                      ? "Proyek"
                      : "Layanan"}
                </Copy>{" "}
                ·{" "}
                <strong>
                  <Copy>{context.title}</Copy>
                </strong>
              </p>
            )}
          </div>
          <div className="studio-dark form-surface">
            <div className="mb-4 sm:mb-6">
              <div
                className="studio-mode grid w-full grid-cols-2 border-b border-white/30"
                role="group"
                aria-label={translate("Pilih cara mengirim detail proyek")}
              >
                <button
                  type="button"
                  onClick={() => setMode("wizard")}
                  aria-pressed={mode === "wizard"}
                  className={cn(
                    "inline-flex min-h-12 items-center justify-center px-3 py-2 text-sm font-medium transition-colors",
                    mode === "wizard"
                      ? "bg-text-inverse text-forest-900"
                      : "text-white/70 hover:text-white",
                  )}
                >
                  <Copy>Panduan proyek</Copy>
                </button>
                <button
                  type="button"
                  onClick={() => setMode("form")}
                  aria-pressed={mode === "form"}
                  className={cn(
                    "inline-flex min-h-12 items-center justify-center px-3 py-2 text-sm font-medium transition-colors",
                    mode === "form"
                      ? "bg-text-inverse text-forest-900"
                      : "text-white/70 hover:text-white",
                  )}
                >
                  <Copy>Form langsung</Copy>
                </button>
              </div>
            </div>

            <div hidden={mode !== "wizard"}>
              <ContactWizard draft={inquiry} service={context?.service} />
              <p className="mt-3 text-xs text-text-inverse/85">
                <Copy>Detail yang dikirim dipakai untuk konsultasi.</Copy>{" "}
                <Link
                  href="/kebijakan-privasi"
                  className="underline underline-offset-2"
                >
                  <Copy>Kebijakan privasi</Copy>
                </Link>
                .
              </p>
            </div>
            <form
              hidden={mode !== "form"}
              noValidate
              onSubmit={(event) => {
                void handleSubmit(onSubmit, onInvalid)(event);
              }}
              className="contact-form-card editorial-enter"
            >
              <div className="grid gap-5 md:grid-cols-2">
                <Field
                  id={`${formId}-name`}
                  label={contactContent.fields.name.label}
                  error={errors.name?.message}
                >
                  <Input
                    id={`${formId}-name`}
                    placeholder={translate(
                      contactContent.fields.name.placeholder,
                    )}
                    variant="inverse"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={
                      errors.name ? `${formId}-name-error` : undefined
                    }
                    autoComplete="name"
                    {...register("name")}
                  />
                </Field>

                <Field
                  id={`${formId}-email`}
                  label={contactContent.fields.email.label}
                  error={errors.email?.message}
                >
                  <Input
                    id={`${formId}-email`}
                    type="email"
                    placeholder={translate(
                      contactContent.fields.email.placeholder,
                    )}
                    variant="inverse"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? `${formId}-email-error` : undefined
                    }
                    autoComplete="email"
                    {...register("email")}
                  />
                </Field>

                <Field
                  id={`${formId}-projectType`}
                  label={contactContent.fields.projectType.label}
                  error={errors.projectType?.message}
                >
                  <Controller
                    name="projectType"
                    control={control}
                    render={({ field }) => (
                      <Select
                        name={field.name}
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger
                          id={`${formId}-projectType`}
                          className="contact-select-trigger"
                          variant="inverse"
                          aria-invalid={Boolean(errors.projectType)}
                          aria-describedby={
                            errors.projectType
                              ? `${formId}-projectType-error`
                              : undefined
                          }
                          onBlur={field.onBlur}
                        >
                          <SelectValue
                            placeholder={translate(
                              contactContent.fields.projectType.placeholder,
                            )}
                          />
                        </SelectTrigger>

                        <SelectContent
                          position="popper"
                          sideOffset={8}
                          collisionPadding={16}
                          variant="inverse"
                        >
                          {contactContent.projectTypes.map((type) => (
                            <SelectItem
                              key={type}
                              value={type}
                              variant="inverse"
                            >
                              <Copy>{type}</Copy>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>

                <Field
                  id={`${formId}-location`}
                  label={contactContent.fields.location.label}
                  error={errors.location?.message}
                >
                  <Input
                    id={`${formId}-location`}
                    placeholder={translate(
                      contactContent.fields.location.placeholder,
                    )}
                    variant="inverse"
                    aria-invalid={Boolean(errors.location)}
                    aria-describedby={
                      errors.location ? `${formId}-location-error` : undefined
                    }
                    autoComplete="address-level2"
                    {...register("location")}
                  />
                </Field>
              </div>

              <div className="mt-5">
                <Field
                  id={`${formId}-message`}
                  label={contactContent.fields.message.label}
                  error={errors.message?.message}
                >
                  <Textarea
                    id={`${formId}-message`}
                    placeholder={translate(
                      contactContent.fields.message.placeholder,
                    )}
                    variant="inverse"
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? `${formId}-message-error` : undefined
                    }
                    {...register("message")}
                  />
                </Field>
              </div>

              {message && (
                <p
                  role={message.kind === "error" ? "alert" : "status"}
                  className={cn(
                    "mt-4 rounded-md border p-3 text-sm",
                    message.kind === "error"
                      ? "border-red-300/60 text-red-200"
                      : "border-forest-200/40 text-text-inverse",
                  )}
                >
                  <Copy>{message.text}</Copy>
                </p>
              )}
              <p className="mt-5 text-xs text-text-inverse/85">
                <Copy>Detail yang dikirim dipakai untuk konsultasi.</Copy>{" "}
                <Link
                  href="/kebijakan-privasi"
                  className="underline underline-offset-2"
                >
                  <Copy>Kebijakan privasi</Copy>
                </Link>
                .
              </p>
              <div className="mt-6">
                <Button
                  type="submit"
                  variant="gold"
                  size="lg"
                  className="contact-submit-button w-full"
                  disabled={isSubmitting}
                >
                  <Copy>
                    {isSubmitting ? "Mengirim…" : "Kirim detail proyek"}
                  </Copy>
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="contact-field-label">
        <Copy>{label}</Copy>
      </label>

      {children}

      {error ? (
        <p id={`${id}-error`} role="alert" className="contact-field-error">
          <Copy>{error}</Copy>
        </p>
      ) : null}
    </div>
  );
}
