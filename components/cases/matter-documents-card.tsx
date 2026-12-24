import { FileText } from "lucide-react";
import { DocumentAnalysisCard } from "@/components/ai/document-analysis-card";
import { DocumentDownloadButton, MatterDocumentUploader } from "@/components/cases/matter-document-uploader";
import { formatDate } from "@/lib/time";
import { useT } from "#i18n";

export type MatterDocument = {
  id: string;
  fileName: string;
  storagePath: string;
  createdAt: string;
  uploadedBy?: string | null;
};

export function MatterDocumentsCard({
  matterId,
  documents,
  aiReady = false,
}: {
  matterId: string;
  documents: MatterDocument[];
  aiReady?: boolean;
}) {
  const t = useT();
  return (
    <section className="sap-card">
      <div className="sap-card-body md:p-5">
        <h2 className="text-base font-semibold sm:text-lg">{t("Documents")}</h2>
        <MatterDocumentUploader matterId={matterId} />
        {documents.length === 0 ? (<p className="text-sm text-muted-foreground">{t("No documents uploaded yet.")}</p>) : (<ul className="divide-y divide-border border-t border-border">
            {documents.map((doc) => (
              <li key={doc.id} className="space-y-3 py-3 last:pb-0">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 break-words font-medium">{doc.fileName}</p>
                    <p className="text-sm text-muted-foreground">
                      {t.date(formatDate(doc.createdAt))}
                      {doc.uploadedBy ? ` · ${doc.uploadedBy}` : ""}
                    </p>
                  </div>
                  <DocumentDownloadButton documentId={doc.id} />
                </div>
                {aiReady ? <DocumentAnalysisCard documentId={doc.id} fileName={doc.fileName} /> : null}
              </li>
            ))}
          </ul>)}
      </div>
    </section>
  );
}
