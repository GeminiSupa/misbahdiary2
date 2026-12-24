import { FileText } from "lucide-react";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/office/print-button";
import { SignForm } from "@/components/office/sign-form";
import { Button } from "@/components/ui/button";
import { pageMetadata } from "@/lib/i18n/metadata";
import { CASE_FILES, getSignatureRequest, officeAdmin } from "@/lib/server/signing";
import { formatDateTime } from "@/lib/time";
import { getT } from "#i18n";

export const generateMetadata = pageMetadata({ title: "Sign a document" });
export const dynamic = "force-dynamic";

export default async function SignPage({ params }: { params: Promise<{ token: string }> }) {
  const t = await getT();
  const { token } = await params;
  const request = await getSignatureRequest(token);
  if (!request || request.status === "cancelled") notFound();
  const expired = request.status === "sent" && new Date(request.expires_at) < new Date();
  if (request.status === "sent" && !request.viewed_at && !expired) {
    await officeAdmin.from("signature_requests").update({ viewed_at: new Date().toISOString() }).eq("id", request.id).is("viewed_at", null);
  }
  const { data: file } = request.storage_path && !expired
    ? await officeAdmin.storage.from(CASE_FILES).createSignedUrl(request.storage_path, 60 * 30)
    : { data: null };
  const signed = request.status === "signed";

  const record: [string, string | null][] = [
    ["Signed by", request.signed_name],
    ["Sent to", [request.signer_name, request.signer_email].filter(Boolean).join(", ")],
    ["Sent", t.date(formatDateTime(request.created_at))],
    ["First opened", request.viewed_at && t.date(formatDateTime(request.viewed_at))],
    ["Signed on", request.finished_at && t.date(formatDateTime(request.finished_at))],
    ["Internet address", request.signed_ip],
    ["Device", request.signed_device],
    ["Document fingerprint (SHA-256)", request.content_sha256],
  ];

  return (
    <>
      <div>
        <p className="text-sm text-muted-foreground">{signed ? t("Signed document from {0}", [request.firm?.name]) : t("{0} asks {1} to sign", [request.firm?.name, request.signer_name])}</p>
        <h1 className="mt-1 break-words text-2xl font-bold tracking-tight">{request.title}</h1>
      </div>
      {request.body && !expired ? <div dir="auto" className="whitespace-pre-wrap break-words rounded-xl border border-border bg-card p-4 leading-relaxed sm:p-6">{request.body}</div> : null}
      {file?.signedUrl ? (
        <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
          <p className="flex items-center gap-2 break-all font-medium"><FileText className="h-5 w-5 shrink-0" aria-hidden />{request.file_name}</p>
          <Button asChild variant="outline" className="mt-3 print:hidden"><a href={file.signedUrl} target="_blank" rel="noopener noreferrer">{t("Open and read the PDF")}</a></Button>
        </div>
      ) : null}
      {request.status === "sent" ? (
        expired ? <p className="rounded-lg bg-warning-soft p-4">{t("This link has expired. Ask the law firm for a new one.")}</p> : <SignForm token={token} signerName={request.signer_name} />
      ) : null}
      {request.status === "declined" ? <p className="rounded-lg bg-secondary p-4">{t("{0} did not sign this document.", [request.signer_name])} {request.decline_reason}</p> : null}
      {signed ? (
        <section className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-6">
          <h2 className="text-lg font-semibold">{t("Signature record")}</h2>
          {request.signature_image ? (
            // eslint-disable-next-line @next/next/no-img-element -- a small drawing stored with the record
            <img src={request.signature_image} alt={t("Signature of {0}", [request.signed_name])} className="h-24 rounded-lg border border-border bg-white" />
          ) : null}
          <dl className="space-y-2 text-sm">
            {record.filter(([, value]) => value).map(([label, value]) => (
              <div key={label} className="grid gap-0.5 sm:grid-cols-[12rem_1fr]"><dt className="text-muted-foreground">{t(label)}</dt><dd className="break-all">{value}</dd></div>
            ))}
          </dl>
          <p className="text-sm text-muted-foreground">{t("Lawyer Diary records these details. It does not check who the signer is.")}</p>
          <PrintButton />
        </section>
      ) : null}
    </>
  );
}
