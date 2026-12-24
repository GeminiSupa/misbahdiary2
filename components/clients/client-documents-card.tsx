 "use client";

import { Button } from "@/components/ui/button";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { uploadClientDocument, getSignedClientDocumentUrl } from "@/app/[locale]/(app)/clients/actions";
import { Loader2, Download, Camera, Upload as UploadIcon } from "lucide-react";
import { formatDate } from "@/lib/time";
import { useT } from "#i18n";

export type ClientDocument = {
  id: string;
  fileName: string;
  storagePath: string;
  createdAt: string;
  uploadedBy?: string | null;
};

type ClientDocumentsCardProps = {
  clientId: string;
  documents: ClientDocument[];
};

export function ClientDocumentsCard({ clientId, documents }: ClientDocumentsCardProps) {
  const t = useT();
  return (
    <div className="sap-card">
      <div className="sap-card-body space-y-4">
        <div className="sap-card-header">
          <div>
            <h2 className="text-lg font-semibold text-foreground">{t("Client documents")}</h2>
          </div>
        </div>

        <ClientDocumentUploader clientId={clientId} />

        {documents.length === 0 ? (<div className="sap-subtle">
            <p className="text-sm text-muted-foreground">
              {t("No documents yet.")}
            </p>
          </div>) : (<div className="space-y-3">
            {documents.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3">
                <div className="min-w-0">
                  <p className="break-words font-medium">{doc.fileName}</p>
                  <p className="text-sm text-muted-foreground">{t("Added {0}", [t.date(formatDate(doc.createdAt))])}</p>
                </div>
                <ClientDocumentDownloadButton documentId={doc.id} />
              </div>
            ))}
          </div>)}
      </div>
    </div>
  );
}

type ClientDocumentUploaderProps = {
  clientId: string;
};

function ClientDocumentUploader({ clientId }: ClientDocumentUploaderProps) {
  const t = useT();
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const router = useRouter();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    
    // Check if file was actually captured/selected
    if (!file) {
      // Only show error if input had a value (user tried to select)
      if (input.value) {
        setError("No file captured. Please try taking the photo again.");
        input.value = ""; // Reset input
      }
      setSelectedFile(null);
      return;
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      setError(`File size exceeds 10MB limit. Selected file is ${(file.size / 1024 / 1024).toFixed(2)}MB.`);
      input.value = ""; // Reset input
      setSelectedFile(null);
      return;
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(jpg|jpeg|png|webp|pdf)$/i)) {
      setError("Invalid file type. Please select an image (JPG, PNG, WebP) or PDF file.");
      input.value = ""; // Reset input
      setSelectedFile(null);
      return;
    }
    
    setSelectedFile(file);
    setError(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    
    if (!selectedFile) {
      setError("Select a file before uploading.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("clientId", clientId);

    startTransition(async () => {
      try {
        const result = await uploadClientDocument(formData);
        if (!result.success) {
          setError(result.message ?? "Unable to upload document. Please try again or contact support at /contact if the issue persists.");
          return;
        }
        // Reset both file inputs
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        if (cameraInputRef.current) {
          cameraInputRef.current.value = "";
        }
        formRef.current?.reset();
        setSelectedFile(null);
        setError(null);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to upload document. Please try again.");
      }
    });
  };

  const triggerFileInput = () => {
    // Reset input to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    fileInputRef.current?.click();
  };

  const triggerCameraInput = () => {
    // Reset input to allow capturing again
    if (cameraInputRef.current) {
      cameraInputRef.current.value = "";
    }
    cameraInputRef.current?.click();
  };

  return (
    <form
      ref={formRef}
      className="flex flex-col gap-3 rounded-lg bg-muted p-3"
      onSubmit={handleSubmit}
    >
      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.webp"
        className="hidden"
        onChange={handleFileChange}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
        onClick={(e) => {
          // Reset value on click to ensure onChange fires even if same file is selected
          const target = e.target as HTMLInputElement;
          target.value = "";
        }}
      />

      {/* Upload options */}
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={triggerFileInput}
          className="flex-1"
        >
          <UploadIcon className="h-4 w-4" />
          {t("Choose file")}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={triggerCameraInput}
          className="flex-1"
        >
          <Camera className="h-4 w-4" />
          {t("Take photo")}
        </Button>
      </div>

      {/* Selected file display */}
      {selectedFile && (<div className="rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-sm">
          <p className="font-medium text-foreground">{t("Selected: {0}", [selectedFile.name])}</p>
          <p className="text-xs text-muted-foreground">
            {t("{0} MB", [(selectedFile.size / 1024 / 1024).toFixed(2)])}
          </p>
        </div>)}

      {/* Upload button and info */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <p className="flex-1 text-sm text-muted-foreground">
          {t("CNIC, power of attorney, engagement letter. PDF or photo, up to 10 MB.")}
        </p>
        <Button 
          type="submit" 
          size="sm" 
          disabled={isPending || !selectedFile}
          className="w-full sm:w-auto"
        >
          {isPending ? (<>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("Uploading...")}
            </>) : (<>
              <UploadIcon className="h-4 w-4" />
              {t("Upload")}
            </>)}
        </Button>
      </div>
      {error ? <p className="text-sm text-destructive">{t.msg(error)}</p> : null}
    </form>
  );
}

type ClientDocumentDownloadButtonProps = {
  documentId: string;
};

function ClientDocumentDownloadButton({ documentId }: ClientDocumentDownloadButtonProps) {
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
              const result = await getSignedClientDocumentUrl(documentId);
              if (!result.success || !result.url) {
                setError(result.message ?? "Unable to generate download link. Please try again or contact support at /contact if the issue persists.");
                return;
              }
              window.location.assign(result.url);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Unable to generate download link. Please try again.");
            }
          });
        }}
        disabled={isPending}
      >
        {isPending ? (<Loader2 className="h-4 w-4 animate-spin" />) : (<Download className="h-4 w-4" />)}
        {t("Download")}
      </Button>
      {error ? <p className="text-sm text-destructive">{t.msg(error)}</p> : null}
    </div>
  );
}


