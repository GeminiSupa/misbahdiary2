"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { uploadMatterDocument, getSignedMatterDocumentUrl } from "@/app/[locale]/(app)/cases/[id]/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Download } from "lucide-react";
import { useT } from "#i18n";

type MatterDocumentUploaderProps = {
  matterId: string;
  /**
   * Optional: when provided, this upload will be treated as a
   * hearing-specific document (typically a hearing order).
   */
  hearingId?: string;
};

type DocumentDownloadButtonProps = {
  documentId: string;
};

export function MatterDocumentUploader({ matterId, hearingId }: MatterDocumentUploaderProps) {
  const t = useT();
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <form
      ref={formRef}
      className="flex flex-col gap-3 rounded-lg bg-muted/60 p-3"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);
        const formData = new FormData(event.currentTarget);
        formData.append("matterId", matterId);
        if (hearingId) {
          formData.append("hearingId", hearingId);
        }
        const file = formData.get("file");
        if (!(file instanceof File) || file.size === 0) {
          setError("Please select a file to upload. The file must not be empty.");
          return;
        }

        // Validate file size (max 10MB)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
          setError(`File size exceeds 10MB limit. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB. Please compress or use a smaller file.`);
          return;
        }
        startTransition(async () => {
          try {
            const result = await uploadMatterDocument(formData);
            if (!result.success) {
              setError(result.message ?? "Unable to upload document. Please try again.");
              return;
            }
            formRef.current?.reset();
            setError(null);
            router.refresh();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Unable to upload document. Please try again.");
          }
        });
      }}
    >
      <Input name="file" aria-label={t("Choose a file")} type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.xls,.xlsx" />
      <div className="flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span className="min-w-0 wrap-break-word">
          {t("PDF, Word, Excel or photo, up to 10 MB")}
        </span>
        <Button type="submit" size="sm" disabled={isPending} className="w-full sm:w-auto" variant="secondary">
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {t("Upload")}
        </Button>
      </div>
      {error ? <p role="alert" className="text-sm text-destructive">{t.msg(error)}</p> : null}
    </form>
  );
}

export function DocumentDownloadButton({ documentId }: DocumentDownloadButtonProps) {
  const t = useT();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          setError(null);
          startTransition(async () => {
            try {
              const result = await getSignedMatterDocumentUrl(documentId);
              if (!result.success || !result.url) {
                setError(result.message ?? "Unable to generate download link. Please try again.");
                return;
              }
              // Same tab: phones block a window opened after waiting for the server, and the file downloads anyway.
              window.location.assign(result.url);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Unable to generate download link. Please try again.");
            }
          });
        }}
        disabled={isPending}
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} 
        <span className="sr-only sm:not-sr-only">{t("Download")}</span>
      </Button>
      {error ? <p role="alert" className="text-sm text-destructive">{t.msg(error)}</p> : null}
    </div>
  );
}
