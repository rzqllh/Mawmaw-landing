import { logServerError } from "../../common/server-log.ts";

export class CatalogUnavailableError extends Error {
  constructor() {
    super("Konten sementara belum bisa dimuat.");
    this.name = "CatalogUnavailableError";
  }
}

export async function readCatalog<T>(read: () => Promise<T>, report = (error: unknown) => logServerError("catalog.read_failed", error)): Promise<T> {
  try { return await read(); }
  catch (error) {
    report(error);
    throw new CatalogUnavailableError();
  }
}

export async function readCatalogSection<T>(read: () => Promise<T>): Promise<{status:"ready";data:T}|{status:"unavailable"}> {
  try { return {status:"ready",data:await read()}; }
  catch (error) {
    if (error instanceof CatalogUnavailableError) return {status:"unavailable"};
    throw error;
  }
}

export async function readRelatedCatalog<T>(read: () => Promise<T[]>): Promise<T[]> {
  const result = await readCatalogSection(read);
  return result.status === "ready" ? result.data : [];
}
