type Identified = { id: string };

export function moveOrderedItem<T extends Identified>(items: T[], from: string, to: string): T[] | null {
  const oldIndex = items.findIndex(item => item.id === from);
  const newIndex = items.findIndex(item => item.id === to);
  if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return null;
  const result = [...items];
  const [item] = result.splice(oldIndex, 1);
  result.splice(newIndex, 0, item);
  return result;
}

export async function persistOrder<T extends Identified>(
  previous: T[],
  next: T[],
  save: (items: { id: string; sortOrder: number }[]) => Promise<{ success: boolean; error?: string }>,
): Promise<{success:true;items:T[]}|{success:false;error:string;items:T[]}> {
  try {
    const result = await save(next.map((item,sortOrder)=>({id:item.id,sortOrder})));
    if (result.success) return {success:true,items:next};
    return {success:false,error:result.error || "Urutan belum tersimpan. Coba lagi.",items:previous};
  } catch {
    return {success:false,error:"Urutan belum tersimpan. Coba lagi.",items:previous};
  }
}
