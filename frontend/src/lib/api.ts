import type { StoredDocument } from "@/types/document";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function getErrorMessage(response: Response): Promise<string> {
  try {
    const data: { detail?: unknown } = await response.json();
    if (typeof data.detail === "string") {
      return data.detail;
    }
  } catch {
    // Response body was not JSON; fall through.
  }
  return `Request failed (${response.status})`;
}

export async function uploadDocument(file: File): Promise<StoredDocument> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/api/documents/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }
  return (await response.json()) as StoredDocument;
}

export async function listDocuments(): Promise<StoredDocument[]> {
  const response = await fetch(`${API_BASE_URL}/api/documents`, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }
  return (await response.json()) as StoredDocument[];
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unitIndex]}`;
}
