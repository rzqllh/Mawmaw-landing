"use client";

import { SortableList } from "@/features/ordering";
import { DataGridItem } from "@/components/admin/ui/data-grid";
import { ServiceActions } from "./service-actions";
import type { Service } from "@/shared/db-types";

export type ServiceOrderItem = Pick<Service,"id"|"title"|"description"|"imageSrc"|"sortOrder">;

export function ServiceOrderingList({ items }: { items: ServiceOrderItem[] }) {
  return (
    <SortableList items={items} model="Service" renderItem={(service,reorderAction) => (
      <DataGridItem id={service.id} title={service.title} excerpt={service.description} coverSrc={service.imageSrc}
        editUrl={`/admin/services/${service.id}/edit`}
        deleteAction={<ServiceActions id={service.id} title={service.title} />}
        reorderAction={reorderAction}
      />
    )} />
  );
}
