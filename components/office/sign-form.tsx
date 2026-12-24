"use client";

import { useRef, useState, useTransition, type PointerEvent } from "react";
import { Loader2 } from "lucide-react";
import { declineDocument, signDocument } from "@/app/[locale]/sign/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "#i18n";

export function SignForm({ token, signerName }: { token: string; signerName: string }) {
  const t = useT();
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<[number, number] | null>(null);
  const [name, setName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const point = (event: PointerEvent<HTMLCanvasElement>): [number, number] => {
    const box = event.currentTarget.getBoundingClientRect();
    return [((event.clientX - box.left) / box.width) * 600, ((event.clientY - box.top) / box.height) * 200];
  };
  const draw = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!last.current) return;
    const context = event.currentTarget.getContext("2d")!;
    const next = point(event);
    context.lineWidth = 3;
    context.lineCap = "round";
    context.strokeStyle = "#0b1b33";
    context.beginPath();
    context.moveTo(...last.current);
    context.lineTo(...next);
    context.stroke();
    last.current = next;
    setDrawn(true);
  };
  const clear = () => {
    canvas.current?.getContext("2d")?.clearRect(0, 0, 600, 200);
    setDrawn(false);
  };
  const run = (action: () => Promise<{ success: boolean; message?: string }>) => startTransition(async () => {
    setError(null);
    const result = await action().catch(() => ({ success: false, message: "Could not reach the server. Please try again." }));
    if (!result.success) setError(result.message ?? "Could not save. Please try again.");
  });

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="space-y-1.5">
        <Label htmlFor="sign-name">{t("Type your full name")}</Label>
        <Input id="sign-name" value={name} maxLength={120} autoComplete="name" placeholder={signerName} onChange={(event) => setName(event.target.value)} />
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between"><p className="text-sm font-medium">{t("Draw your signature")} <span className="font-normal text-muted-foreground">{t("(optional)")}</span></p>
          {drawn ? <Button type="button" size="sm" variant="ghost" onClick={clear}>{t("Clear")}</Button> : null}</div>
        <canvas
          ref={canvas} width={600} height={200} role="img" aria-label={t("Draw your signature")}
          className="aspect-[3/1] w-full touch-none rounded-lg border border-dashed border-input bg-white"
          onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); last.current = point(event); }}
          onPointerMove={draw} onPointerUp={() => { last.current = null; }} onPointerCancel={() => { last.current = null; }}
        />
      </div>
      <label className="flex min-h-11 items-start gap-3 text-sm font-medium">
        <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-primary" />
        {t("I have read this document, I agree to it, and I want to sign it electronically.")}
      </label>
      {error ? <p role="alert" className="text-sm text-destructive">{t.msg(error)}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button disabled={pending || !agreed || name.trim().length < 2} onClick={() => run(() => signDocument(token, name, drawn ? canvas.current!.toDataURL("image/png") : null, agreed))}>
          {pending ? <Loader2 className="animate-spin" /> : null}{t("Sign document")}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setDeclining(!declining)}>{t("I do not want to sign")}</Button>
      </div>
      {declining ? (
        <div className="space-y-2 border-t border-border pt-4">
          <Label htmlFor="decline">{t("Reason")} <span className="font-normal text-muted-foreground">{t("(optional)")}</span></Label>
          <Textarea id="decline" rows={2} maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} />
          <Button variant="outline" disabled={pending} onClick={() => run(() => declineDocument(token, reason))}>{t("Send my answer")}</Button>
        </div>
      ) : null}
    </div>
  );
}
