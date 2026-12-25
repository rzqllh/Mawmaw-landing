"use client";

import { useRef, useOptimistic, useTransition, type ReactNode } from "react";
import {
  closestCenter, DndContext, KeyboardSensor, PointerSensor,
  useSensor, useSensors, type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CaretDown, CaretUp, DotsSixVertical } from "@phosphor-icons/react";
import { toast } from "sonner";
import { reorderItems } from "../api/ordering-actions";
import { moveOrderedItem, persistOrder } from "../order-transaction";

function SortableItem({ id, renderItem, disabled, canMoveUp, canMoveDown, onMove }: {
  id: string; renderItem: (dragHandle: ReactNode) => ReactNode; disabled: boolean;
  canMoveUp: boolean; canMoveDown: boolean; onMove: (direction: -1|1) => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  const handleStyle = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-forest-700 hover:bg-forest-100 focus-visible:outline-2 focus-visible:outline-gold-700 disabled:opacity-40 disabled:cursor-not-allowed";
  const dragHandle = (
    <div className="inline-flex items-center gap-0.5" role="group" aria-label="Ubah urutan item">
      <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners} disabled={disabled}
        className={handleStyle + " cursor-grab touch-none active:cursor-grabbing"} aria-label="Seret untuk mengubah urutan">
        <DotsSixVertical aria-hidden="true" size={22} />
      </button>
      <button type="button" disabled={disabled || !canMoveUp} onClick={() => onMove(-1)} className={handleStyle} aria-label="Naikkan urutan"><CaretUp aria-hidden="true" size={18}/></button>
      <button type="button" disabled={disabled || !canMoveDown} onClick={() => onMove(1)} className={handleStyle} aria-label="Turunkan urutan"><CaretDown aria-hidden="true" size={18}/></button>
    </div>
  );
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 10 : 1 }}
      className={isDragging ? "opacity-70 ring-2 ring-forest-700 rounded-xl" : ""}>
      {renderItem(dragHandle)}
    </div>
  );
}

interface SortableListProps<T extends { id: string }> {
  items: T[];
  model: "Project" | "Service";
  renderItem: (item: T, dragHandle: ReactNode) => ReactNode;
}

export function SortableList<T extends { id: string }>({ items: initialItems, model, renderItem }: SortableListProps<T>) {
  const [items, setOptimisticItems] = useOptimistic(initialItems);
  const [isSaving, startTransition] = useTransition();
  const lock = useRef(false);
  const sensors = useSensors(useSensor(PointerSensor, {activationConstraint:{distance:6}}), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  async function move(from: string, to: string) {
    if (lock.current) return;
    const previous = items;
    const next = moveOrderedItem(previous, from, to);
    if (!next) return;
    lock.current = true;
    startTransition(async () => {
      setOptimisticItems(next);
      try {
        const result = await persistOrder(previous, next, changes => reorderItems(changes, model));
        if (result.success) toast.success("Urutan tersimpan.");
        else toast.error(result.error);
      } finally {
        lock.current = false;
      }
    });
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (over) void move(String(active.id), String(over.id));
  }

  return (
    <div className="relative w-full" aria-busy={isSaving}>
      <p role="status" className="mb-2 min-h-5 text-sm text-text-secondary">{isSaving ? "Menyimpan urutan…" : ""}</p>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-4">
            {items.map((item, index) => (
              <SortableItem key={item.id} id={item.id} disabled={isSaving}
                canMoveUp={index > 0} canMoveDown={index < items.length - 1}
                onMove={direction => { const target = items[index + direction]; if (target) void move(item.id,target.id); }}
                renderItem={dragHandle => renderItem(item,dragHandle)} />
            ))}
            {items.length === 0 && <p className="rounded-md border border-forest-900/15 p-4 text-center text-sm text-text-secondary">Belum ada data.</p>}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
