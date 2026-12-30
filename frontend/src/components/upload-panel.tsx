"use client";

import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from "react";

import { formatBytes, listDocuments, uploadDocument } from "@/lib/api";
import type { StoredDocument } from "@/types/document";

const ACCEPTED_TYPES = ".pdf,.pptx,.docx,.md,.txt";

type UploadStatus = "uploading" | "done" | "error";

interface UploadItem {
  key: string;
  name: string;
  status: UploadStatus;
  message?: string;
}

function kindLabel(kind: string): string {
  return kind.toUpperCase();
}

function formatUploadedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function UploadPanel() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [documents, setDocuments] = useState<StoredDocument[]>([]);
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    listDocuments()
      .then((docs) => {
        if (!cancelled) {
          setDocuments(docs);
          setListError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setListError("Could not reach the backend. Is the FastAPI server running on port 8000?");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    for (const file of files) {
      const key = `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      setUploads((prev) => [{ key, name: file.name, status: "uploading" }, ...prev]);

      try {
        const saved = await uploadDocument(file);
        setDocuments((prev) => [saved, ...prev.filter((doc) => doc.id !== saved.id)]);
        setUploads((prev) =>
          prev.map((item) => (item.key === key ? { ...item, status: "done" } : item)),
        );
        setListError(null);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Upload failed.";
        setUploads((prev) =>
          prev.map((item) =>
            item.key === key ? { ...item, status: "error", message } : item,
          ),
        );
      }
    }
  }

  function openFilePicker() {
    inputRef.current?.click();
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files.length > 0) {
      void handleFiles(event.dataTransfer.files);
    }
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
  }

  function handleDropzoneKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openFilePicker();
    }
  }

  return (
    <div className="flex flex-col gap-10">
      <section>
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload documents"
          onClick={openFilePicker}
          onKeyDown={handleDropzoneKeyDown}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`flex cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${
            isDragging
              ? "border-emerald-500 bg-emerald-50"
              : "border-stone-300 bg-white hover:border-emerald-400 hover:bg-emerald-50/40"
          }`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path d="M12 16V4" />
              <path d="m7 9 5-5 5 5" />
              <path d="M20 16.5a3.5 3.5 0 0 0-1-6.8A5.5 5.5 0 0 0 8.2 8.3 4 4 0 0 0 4 12.2 4.3 4.3 0 0 0 8.3 16.5H20Z" />
            </svg>
          </div>

          <div>
            <p className="text-base font-medium text-stone-900">
              {isDragging ? "Drop your files to upload" : "Drag & drop your files here"}
            </p>
            <p className="mt-1 text-sm text-stone-500">
              or <span className="font-medium text-emerald-700 underline underline-offset-2">browse your computer</span>
            </p>
          </div>

          <p className="text-xs text-stone-400">PDF, PPTX, DOCX, MD, TXT · up to 50 MB each</p>

          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_TYPES}
            multiple
            className="hidden"
            onChange={(event) => {
              const files = event.target.files;
              if (files && files.length > 0) {
                void handleFiles(files);
              }
              event.target.value = "";
            }}
          />
        </div>

        {uploads.length > 0 && (
          <ul className="mt-4 flex flex-col gap-2" aria-live="polite">
            {uploads.map((item) => (
              <li
                key={item.key}
                className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm"
              >
                <span className="truncate font-medium text-stone-700">{item.name}</span>
                {item.status === "uploading" && (
                  <span className="flex shrink-0 items-center gap-2 text-stone-500">
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-stone-300 border-t-emerald-600" />
                    Uploading…
                  </span>
                )}
                {item.status === "done" && (
                  <span className="shrink-0 font-medium text-emerald-700">Saved ✓</span>
                )}
                {item.status === "error" && (
                  <span className="shrink-0 text-right text-red-600">{item.message ?? "Upload failed"}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-stone-900">Your documents</h2>
          {!loading && !listError && (
            <span className="text-sm text-stone-500">
              {documents.length} {documents.length === 1 ? "document" : "documents"}
            </span>
          )}
        </div>

        {listError && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {listError}
          </div>
        )}

        {!listError && loading && (
          <p className="text-sm text-stone-500">Loading your library…</p>
        )}

        {!listError && !loading && documents.length === 0 && (
          <div className="rounded-2xl border border-stone-200 bg-white px-6 py-10 text-center">
            <p className="text-sm font-medium text-stone-700">No documents yet</p>
            <p className="mt-1 text-sm text-stone-500">
              Upload your first PDF, slide deck, or notes above — they will be stored on this machine.
            </p>
          </div>
        )}

        {!listError && documents.length > 0 && (
          <ul className="flex flex-col gap-2">
            {documents.map((doc) => (
              <li
                key={doc.id}
                className="flex items-center gap-4 rounded-xl border border-stone-200 bg-white px-4 py-3"
              >
                <span className="flex h-10 w-12 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-[11px] font-bold tracking-wide text-stone-600">
                  {kindLabel(doc.kind)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-stone-900">{doc.filename}</p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    {formatBytes(doc.size_bytes)} · {formatUploadedAt(doc.uploaded_at)}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                  Stored
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
