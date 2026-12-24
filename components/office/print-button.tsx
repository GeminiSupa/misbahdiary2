"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "#i18n";

export function PrintButton() {
  const t = useT();
  return <Button type="button" variant="outline" className="print:hidden" onClick={() => window.print()}><Printer />{t("Print or save as PDF")}</Button>;
}
