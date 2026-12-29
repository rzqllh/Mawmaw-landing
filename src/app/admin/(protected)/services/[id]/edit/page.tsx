import { getService, EditServiceForm } from "@/features/services";
import React from "react";
import { notFound } from "next/navigation";

export const metadata = {
  title: "Edit Layanan - Admin",
};

export default async function EditServicePage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const service = await getService(params.id);

  if (!service) {
    notFound();
  }

  return <EditServiceForm service={service} />;
}
