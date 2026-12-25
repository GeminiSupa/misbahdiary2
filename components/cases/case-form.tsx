"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Button } from "@/components/ui/button";
import { createMatter, type MatterFormValues } from "@/app/[locale]/(app)/cases/actions";
import {
  matterStatusOptions,
  matterTypeOptions,
  matterCaseTypeOptions,
  matterPartyTypeOptions,
} from "@/lib/constants/cases";
import { COURT_NAME_OTHER_VALUE, pakistanCourtOptions, pakistanDistrictGroups, pakistanDistrictOptions } from "@/lib/constants/geo";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, FileText, CheckCircle2, Sparkles, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { z } from "zod";
import { getAiCapabilitiesStatus } from "@/lib/server/ai-status";
import { useT } from "#i18n";

const formSchema = z
  .object({
    clientId: z.string().uuid({ message: "Select a client" }),
    matterType: z
      .enum(matterTypeOptions.map((option) => option.value) as [string, ...string[]])
      .default("litigation"),
    matterStatus: z
      .enum(matterStatusOptions.map((option) => option.value) as [string, ...string[]])
      .default("fresh diary"),
    caseNumber: z.string().optional().or(z.literal("")),
    caseFileDate: z.string().optional().or(z.literal("")),
    caseType: z
      .enum(matterCaseTypeOptions.map((option) => option.value) as [string, ...string[]])
      .optional()
      .or(z.literal("")),
    caseTypeOther: z.string().optional().or(z.literal("")),
    courtName: z.string().min(1, "Court is required"),
    courtNameOther: z.string().optional().or(z.literal("")),
    district: z.string().min(2, "District is required"),
    clientBrief: z.string().optional().or(z.literal("")),
    againstParties: z.string().optional().or(z.literal("")),
    againstPartiesType: z
      .enum(matterPartyTypeOptions.map((option) => option.value) as [string, ...string[]])
      .default("individual"),
    evidenceProvided: z.string().optional().or(z.literal("")),
    documentsProvided: z.string().optional().or(z.literal("")),
    pendingDocuments: z.string().optional().or(z.literal("")),
    assignedAttorneys: z.array(z.string().uuid()).default([] as string[]),
  })
  .superRefine((data, ctx) => {
    if (data.matterType === "litigation") {
      if (!data.caseType) {
        ctx.addIssue({
          path: ["caseType"],
          code: z.ZodIssueCode.custom,
          message: "Select a case type for litigation matters.",
        });
      }
      if (data.caseType === "other") {
        if (!data.caseTypeOther || data.caseTypeOther.trim().length === 0) {
          ctx.addIssue({
            path: ["caseTypeOther"],
            code: z.ZodIssueCode.custom,
            message: "Please specify the case type when selecting Other.",
          });
        }
      }
      if (!data.caseFileDate) {
        ctx.addIssue({
          path: ["caseFileDate"],
          code: z.ZodIssueCode.custom,
          message: "Provide the court filing date.",
        });
      }
    }
    if (data.courtName === COURT_NAME_OTHER_VALUE) {
      if (!data.courtNameOther || data.courtNameOther.trim().length < 2) {
        ctx.addIssue({
          path: ["courtNameOther"],
          code: z.ZodIssueCode.custom,
          message: "Enter the full court name when selecting Other.",
        });
      }
    }
  });

type Props = {
  clients: Array<{ id: string; name: string }>;
  staff: Array<{ id: string; name: string }>;
  onSuccess?: () => void;
};

export function CaseForm({ clients, staff, onSuccess }: Props) {
  const t = useT();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [aiNotes, setAiNotes] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [aiTemplateType, setAiTemplateType] = useState<
    "generic" | "civil_plaint" | "writ_petition" | "bail_application" | "criminal_complaint" | "appeal_memo"
  >("generic");
  const [aiStatus, setAiStatus] = useState<{ openai: boolean; groq: boolean } | null>(null);
  const [aiDraft, setAiDraft] = useState<{
    draft?: string;
    checklist?: string[];
    questionsForClient?: string[];
    riskNotes?: string[];
    grounds?: string[];
    prayer?: string;
  } | null>(null);

  const form = useForm<MatterFormValues>({
    resolver: zodResolver(formSchema) as Resolver<MatterFormValues>,
    defaultValues: {
      clientId: "",
      matterType: "litigation",
      matterStatus: "fresh diary",
      caseNumber: "",
      caseFileDate: "",
      caseType: "",
      caseTypeOther: "",
      courtName: pakistanCourtOptions[0] ?? "",
      courtNameOther: "",
      district: "",
      clientBrief: "",
      againstParties: "",
      againstPartiesType: "individual",
      evidenceProvided: "",
      documentsProvided: "",
      pendingDocuments: "",
      assignedAttorneys: [],
    },
  });

  const selectedMatterType = useWatch({ control: form.control, name: "matterType" });
  const selectedCaseType = useWatch({ control: form.control, name: "caseType" });
  const selectedCourtName = useWatch({ control: form.control, name: "courtName" });
  const selectedAttorneys = useWatch({ control: form.control, name: "assignedAttorneys" }) || [];

  useEffect(() => {
    getAiCapabilitiesStatus().then((status) =>
      setAiStatus({ openai: status.openai, groq: status.groq }),
    );
  }, []);

  const applyAiSuggestions = (s: Record<string, unknown>) => {
    if (typeof s.clientBrief === "string" && s.clientBrief.trim()) {
      form.setValue("clientBrief", s.clientBrief.trim());
    }
    if (typeof s.againstParties === "string" && s.againstParties.trim()) {
      form.setValue("againstParties", s.againstParties.trim());
    }
    if (typeof s.caseNumber === "string" && s.caseNumber.trim()) {
      form.setValue("caseNumber", s.caseNumber.trim());
    }
    const courtHint = typeof s.suggestedCourtName === "string" ? s.suggestedCourtName.trim() : "";
    if (courtHint) {
      const match = pakistanCourtOptions.find((c) => c.toLowerCase() === courtHint.toLowerCase());
      if (match) {
        form.setValue("courtName", match);
        form.setValue("courtNameOther", "");
      } else {
        form.setValue("courtName", COURT_NAME_OTHER_VALUE);
        form.setValue("courtNameOther", courtHint);
      }
    }
    const dist = typeof s.suggestedDistrict === "string" ? s.suggestedDistrict.trim() : "";
    if (dist) {
      const dMatch = pakistanDistrictOptions.find((d) => d.toLowerCase() === dist.toLowerCase());
      if (dMatch) {
        form.setValue("district", dMatch);
      }
    }
  };

  const handleAiSuggest = async () => {
    setAiMessage(null);
    if (aiStatus && !aiStatus.openai) {
      setAiMessage("Field suggestions are not available right now.");
      return;
    }
    const text = aiNotes.trim();
    if (text.length < 12) {
      setAiMessage("Add a short description (at least a sentence or two) for better suggestions.");
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/matter-suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: text }),
      });
      const data = (await res.json()) as {
        configured?: boolean;
        message?: string;
        suggestions?: Record<string, unknown>;
      };
      if (!res.ok) {
        setAiMessage(data.message ?? "Could not get suggestions.");
        return;
      }
      if (data.configured === false) {
        setAiMessage(data.message ?? "AI suggestions is not available right now.");
        return;
      }
      if (data.suggestions && typeof data.suggestions === "object") {
        applyAiSuggestions(data.suggestions);
        setAiMessage("Fields below were filled from your notes. Review before saving.");
      } else {
        setAiMessage(data.message ?? "No suggestions returned.");
      }
    } catch {
      setAiMessage("Request failed. Try again.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleAiDraft = async () => {
    setAiMessage(null);
    setAiDraft(null);
    if (aiStatus && !aiStatus.groq) {
      setAiMessage("Document drafting is not available right now.");
      return;
    }
    const text = aiNotes.trim();
    if (text.length < 12) {
      setAiMessage("Add a short description (at least a sentence or two) for better drafting.");
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/legal-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes: text,
          templateType: aiTemplateType,
          matterContext: {
            clientName:
              clients.find((c) => c.id === form.getValues("clientId"))?.name || undefined,
            courtName:
              form.getValues("courtName") === COURT_NAME_OTHER_VALUE
                ? form.getValues("courtNameOther") || undefined
                : form.getValues("courtName") || undefined,
            district: form.getValues("district") || undefined,
            caseNumber: form.getValues("caseNumber") || undefined,
            matterType: form.getValues("matterType") || undefined,
          },
        }),
      });

      const data = (await res.json().catch(() => ({}))) as any;
      if (!res.ok) {
        setAiMessage(data.message ?? "Could not generate draft.");
        return;
      }
      if (data.configured === false) {
        setAiMessage(data.message ?? "AI drafting is not available right now.");
        return;
      }

      if (data.suggestions && typeof data.suggestions === "object") {
        applyAiSuggestions(data.suggestions);
      }
      setAiDraft({
        draft: typeof data.draft === "string" ? data.draft : undefined,
        checklist: Array.isArray(data.checklist) ? data.checklist : undefined,
        questionsForClient: Array.isArray(data.questionsForClient) ? data.questionsForClient : undefined,
        riskNotes: Array.isArray(data.riskNotes) ? data.riskNotes : undefined,
        grounds: Array.isArray(data.grounds) ? data.grounds : undefined,
        prayer: typeof data.prayer === "string" ? data.prayer : undefined,
      });

      setAiMessage("Draft generated. Review and copy before using in court.");
    } catch {
      setAiMessage("Request failed. Try again.");
    } finally {
      setAiLoading(false);
    }
  };

  const copyDraft = async () => {
    const text = aiDraft?.draft?.trim();
    if (!text) {
      setAiMessage("No draft to copy yet.");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setAiMessage("Draft copied to clipboard.");
    } catch {
      setAiMessage("Clipboard not available. Select text and copy manually.");
    }
  };

  const ALL_STEPS = [
    { key: "assist", label: "Describe the matter (optional)", fields: [] as const },
    { key: "basic", label: "Client", fields: ["clientId", "matterType", "assignedAttorneys"] as const },
    {
      key: "court",
      label: "Court",
      fields: [
        "courtName",
        "district",
        "matterStatus",
        "caseNumber",
        "caseFileDate",
        "caseType",
        "caseTypeOther",
        "courtNameOther",
      ] as const,
    },
    {
      key: "details",
      label: "Details",
      fields: ["clientBrief", "againstParties", "againstPartiesType"] as const,
    },
    {
      key: "documents",
      label: "Documents",
      fields: ["evidenceProvided", "documentsProvided", "pendingDocuments"] as const,
    },
    { key: "review", label: "Review", fields: [] as const },
  ] as const;

  // The AI step only exists when a provider is set up.
  const aiReady = Boolean(aiStatus?.openai || aiStatus?.groq);
  const FORM_STEPS = ALL_STEPS.filter((step) => step.key !== "assist" || aiReady);

  const [stepKey, setStepKey] = useState<(typeof ALL_STEPS)[number]["key"]>("basic");
  const currentStep = Math.max(
    FORM_STEPS.findIndex((step) => step.key === stepKey),
    0,
  );
  const goToStep = (index: number) =>
    setStepKey(FORM_STEPS[Math.min(Math.max(index, 0), FORM_STEPS.length - 1)].key);
  const isLastStep = currentStep === FORM_STEPS.length - 1;

  const goNext = async () => {
    const fields = FORM_STEPS[currentStep].fields;
    if (fields.length > 0) {
      const valid = await form.trigger([...fields]);
      if (!valid) return;
    }
    goToStep(currentStep + 1);
  };

  const goBack = () => goToStep(currentStep - 1);

  const toggleAttorney = (attorneyId: string) => {
    const current = form.getValues("assignedAttorneys") || [];
    const updated = current.includes(attorneyId)
      ? current.filter((id) => id !== attorneyId)
      : [...current, attorneyId];
    form.setValue("assignedAttorneys", updated);
  };

  const onSubmit = async (values: MatterFormValues) => {
    setFormError(null);
    setIsSubmitting(true);

    const result = await createMatter({
      ...values,
      caseNumber: values.caseNumber || undefined,
      caseFileDate: values.caseFileDate || undefined,
      caseType: values.caseType || undefined,
      caseTypeOther: values.caseType === "other" ? values.caseTypeOther?.trim() || undefined : undefined,
      courtNameOther: values.courtNameOther?.trim() || undefined,
      clientBrief: values.clientBrief || undefined,
      againstParties: values.againstParties || undefined,
      evidenceProvided: values.evidenceProvided || undefined,
      documentsProvided: values.documentsProvided || undefined,
      pendingDocuments: values.pendingDocuments || undefined,
      assignedAttorneys:
        Array.isArray(values.assignedAttorneys) && values.assignedAttorneys.length > 0
          ? values.assignedAttorneys
          : [],
    });

    if (result.success) {
      form.reset();
      onSuccess?.();
      if (result.matterId) {
        router.push(`/cases/${result.matterId}`);
      }
      router.refresh();
      setIsSubmitting(false);
      return;
    }

    if (result.fieldErrors) {
      const badFields = Object.keys(result.fieldErrors);
      const step = ALL_STEPS.find((item) => (item.fields as readonly string[]).some((field) => badFields.includes(field)));
      if (step) setStepKey(step.key);
      Object.entries(result.fieldErrors).forEach(([key, messages]) => {
        const message = messages?.[0];
        if (message) {
          form.setError(key as keyof MatterFormValues, {
            type: "server",
            message,
          });
        }
      });
    }

    if (result.message) {
      setFormError(result.message);
    }

    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6">
      {formError && (<Alert variant="destructive">
          <AlertTitle>{t("Could not create matter")}</AlertTitle>
          <AlertDescription>{t.msg(formError)}</AlertDescription>
        </Alert>)}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">
                {t("Step {0} of {1}", [currentStep + 1, FORM_STEPS.length])}
              </p>
              <p className="text-sm font-semibold text-foreground">{t(FORM_STEPS[currentStep].label)}</p>
            </div>
            <div className="flex gap-1">
              {FORM_STEPS.map((step, index) => (
                <button
                  key={step.key}
                  type="button"
                  onClick={() => index < currentStep && goToStep(index)}
                  className={cn(
                    "h-1.5 flex-1 rounded-full transition-colors",
                    index <= currentStep ? "bg-primary" : "bg-border",
                    index < currentStep && "cursor-pointer",
                  )}
                  aria-label={t(step.label)}
                />
              ))}
            </div>
          </div>

          <div className={cn("space-y-3", stepKey !== "assist" && "hidden")}>
          <div className="rounded-lg border border-dashed border-primary/30 bg-primary/5 p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-primary" />
              <h3 className="text-sm font-medium text-foreground">{t("AI draft assist")}</h3>
            </div>
            <p className="text-xs text-muted-foreground">
              {t("Describe the matter in your own words (parties, court, relief sought). AI can suggest text for several fields—you should always review before saving.")}
            </p>
            <Textarea
              value={aiNotes}
              onChange={(e) => setAiNotes(e.target.value)}
              placeholder={t("e.g. Civil suit for possession in Karachi; plaintiff is our client; case filed in Sindh High Court...")}
              rows={3}
              className="resize-none text-sm"
            />
            <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto] sm:items-center">
              <NativeSelect
                value={aiTemplateType}
                onChange={(e) => setAiTemplateType(e.target.value as typeof aiTemplateType)}
                disabled={aiLoading}
              >
                <option value="generic">{t("Generic (case note + prayer)")}</option>
                <option value="civil_plaint">{t("Civil plaint")}</option>
                <option value="writ_petition">{t("Writ petition (HC)")}</option>
                <option value="bail_application">{t("Bail application")}</option>
                <option value="criminal_complaint">{t("Criminal complaint")}</option>
                <option value="appeal_memo">{t("Appeal memo / revision")}</option>
              </NativeSelect>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={aiLoading}
                onClick={() => void handleAiSuggest()}
                className="w-full sm:w-auto"
              >
                {aiLoading ? (<>
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                    {t("Working…")}
                  </>) : (<>
                    <Sparkles className="h-4 w-4 shrink-0" />
                    {t("Suggest fields")}
                  </>)}
              </Button>
              <Button
                type="button"
                variant="default"
                size="sm"
                disabled={aiLoading}
                onClick={() => void handleAiDraft()}
                className="w-full sm:w-auto"
              >
                {aiLoading ? (<>
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                    {t("Drafting…")}
                  </>) : (<>
                    <FileText className="h-4 w-4 shrink-0" />
                    {t("Generate draft")}
                  </>)}
              </Button>
            </div>

            {aiMessage ? <p className="text-xs text-muted-foreground">{t.msg(aiMessage)}</p> : null}

            {aiDraft?.draft ? (<div className="rounded-lg border border-border bg-background/60 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold text-foreground">{t("Draft output")}</h4>
                  <Button type="button" variant="ghost" size="sm" onClick={() => void copyDraft()}>
                    <Copy className="h-4 w-4 shrink-0" />
                    {t("Copy draft")}
                  </Button>
                </div>
                <Tabs defaultValue="draft" className="mt-2">
                  <TabsList className="w-full sm:w-auto">
                    <TabsTrigger value="draft">{t("Draft")}</TabsTrigger>
                    <TabsTrigger value="checklist">{t("Checklist")}</TabsTrigger>
                    <TabsTrigger value="questions">{t("Questions")}</TabsTrigger>
                    <TabsTrigger value="risks">{t("Risks")}</TabsTrigger>
                  </TabsList>
                  <TabsContent value="draft" className="mt-2">
                    <Textarea value={aiDraft.draft} readOnly rows={10} className="resize-none text-sm" />
                  </TabsContent>
                  <TabsContent value="checklist" className="mt-2">
                    <ul className="list-disc space-y-1 ps-5 text-xs text-muted-foreground">
                      {(aiDraft.checklist ?? []).map((x, idx) => (
                        <li key={idx}>{x}</li>
                      ))}
                    </ul>
                  </TabsContent>
                  <TabsContent value="questions" className="mt-2">
                    <ul className="list-disc space-y-1 ps-5 text-xs text-muted-foreground">
                      {(aiDraft.questionsForClient ?? []).map((x, idx) => (
                        <li key={idx}>{x}</li>
                      ))}
                    </ul>
                  </TabsContent>
                  <TabsContent value="risks" className="mt-2">
                    <ul className="list-disc space-y-1 ps-5 text-xs text-muted-foreground">
                      {(aiDraft.riskNotes ?? []).map((x, idx) => (
                        <li key={idx}>{x}</li>
                      ))}
                    </ul>
                  </TabsContent>
                </Tabs>
              </div>) : null}
          </div>
          </div>

          <div className={cn("space-y-4", stepKey !== "basic" && "hidden")}>
          {/* Basic Information Section */}
          <div className="space-y-4">
            <h3 className="font-semibold">{t("Basic information")}</h3>

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="clientId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("Client")}
                    </FormLabel>
                    <FormControl>
                      <NativeSelect {...field}>
                        <option value="">{t("Select a client")}</option>
                        {clients.map((client) => (
                          <option key={client.id} value={client.id}>
                            {client.name}
                          </option>
                        ))}
                      </NativeSelect>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="matterType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("Matter Type")}
                    </FormLabel>
                    <FormControl>
                      <div className="flex flex-wrap gap-2">
                        {matterTypeOptions.map((option) => (
                          <button
                            type="button"
                            key={option.value}
                            onClick={() => field.onChange(option.value)}
                            className={cn(
                              "flex-1 min-w-[100px] min-h-[44px] rounded-lg border-2 px-3 py-2.5 text-base font-medium transition-all sm:min-h-[40px] sm:text-sm",
                              field.value === option.value
                                ? "border-primary bg-primary text-primary-foreground shadow-md"
                                : "border-border bg-background hover:border-primary/50 hover:bg-accent",
                            )}
                          >
                            {t(option.label)}
                          </button>
                        ))}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="assignedAttorneys"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("Assigned Attorneys")}
                  </FormLabel>
                  <FormControl>
                    <div className="space-y-2">
                      {staff.length === 0 ? (<p className="text-sm text-muted-foreground py-2">{t("No staff members available")}</p>) : (<div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto p-2 border rounded-lg bg-muted/30 sm:grid-cols-2 sm:max-h-32">
                          {staff.map((member) => {
                            const isSelected = selectedAttorneys.includes(member.id);
                            return (
                              <button
                                key={member.id}
                                type="button"
                                onClick={() => toggleAttorney(member.id)}
                                className={cn(
                                  "flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 min-h-[44px] text-base transition-all sm:min-h-[40px] sm:text-sm",
                                  isSelected
                                    ? "border-primary bg-primary/10 text-primary font-medium"
                                    : "border-border bg-background hover:border-primary/50 hover:bg-muted/30",
                                )}
                              >
                                <span>{member.name}</span>
                                {isSelected ? (<CheckCircle2 className="h-4 w-4 text-primary" />) : (<div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30" />)}
                              </button>
                            );
                          })}
                        </div>)}
                    </div>
                  </FormControl>
                  <FormDescription className="text-xs">
                    {t("Click to select attorneys. Selected attorneys will be highlighted.")}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          </div>

          <div className={cn("space-y-4", stepKey !== "court" && "hidden")}>
          {/* Court & Case Details Section */}
          <div className="space-y-4">
            <h3 className="font-semibold">{t("Court & case details")}</h3>

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="courtName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Court Name")}</FormLabel>
                    <FormControl>
                      <NativeSelect {...field}>
                        {pakistanCourtOptions.map((court) => (
                          <option key={court} value={court}>
                            {t(court)}
                          </option>
                        ))}
                        <option value={COURT_NAME_OTHER_VALUE}>{t("Other (type court name)")}</option>
                      </NativeSelect>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="district"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("District")}</FormLabel>
                    <FormControl>
                      <NativeSelect {...field}>
                        <option value="">{t("Select district")}</option>
                        {pakistanDistrictGroups.map((group) => (
                          <optgroup key={group.province} label={t(group.province)}>
                            {group.districts.map((district) => (
                              <option key={district} value={district}>
                                {t(district)}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </NativeSelect>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {selectedCourtName === COURT_NAME_OTHER_VALUE ? (<FormField
                control={form.control}
                name="courtNameOther"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Custom court name")}</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder={t("Full name of court or bench")} className="min-h-[44px] sm:min-h-[40px]" />
                    </FormControl>
                    <FormDescription className="text-xs">{t("Use when your court is not listed above.")}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />) : null}

            <div className="grid gap-4 md:grid-cols-3">
              <FormField
                control={form.control}
                name="matterStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Status")}</FormLabel>
                    <FormControl>
                      <NativeSelect {...field}>
                        {matterStatusOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {t(option.label)}
                          </option>
                        ))}
                      </NativeSelect>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="caseNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Case Number")}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder={t("Optional until court allocates")}
                       
                      />
                    </FormControl>
                    <FormDescription className="text-xs">{t("Leave blank if not yet assigned")}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="caseFileDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("Case File Date")}
                    </FormLabel>
                    <FormControl>
                      <Input {...field} type="date" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {selectedMatterType === "litigation" && (<FormField
                control={form.control}
                name="caseType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Case Type")}</FormLabel>
                    <FormControl>
                      <NativeSelect {...field}>
                        <option value="">{t("Select case type")}</option>
                        {matterCaseTypeOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {t(option.label)}
                          </option>
                        ))}
                      </NativeSelect>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />)}

            {selectedMatterType === "litigation" && selectedCaseType === "other" && (<FormField
                control={form.control}
                name="caseTypeOther"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Specify case type")}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder={t("Enter the case type (e.g. Family, Labour, etc.)")}
                       
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />)}
          </div>
          </div>

          <div className={cn("space-y-4", stepKey !== "details" && "hidden")}>
          {/* Case Details Section */}
          <div className="space-y-4">
            <h3 className="font-semibold">{t("Case details")}</h3>

            <FormField
              control={form.control}
              name="clientBrief"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("Client Brief")}</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={4}
                      placeholder={t("Summarize the facts, relief sought, and mandates provided by the client...")}
                      className="resize-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="againstParties"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Opposing Parties")}</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        rows={3}
                        placeholder={t("List parties involved against your client...")}
                        className="resize-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="againstPartiesType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Party Type")}</FormLabel>
                    <FormControl>
                      <NativeSelect {...field}>
                        {matterPartyTypeOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {t(option.label)}
                          </option>
                        ))}
                      </NativeSelect>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
          </div>

          <div className={cn("space-y-4", stepKey !== "documents" && "hidden")}>
          {/* Documents Section */}
          <div className="space-y-4">
            <h3 className="font-semibold">{t("Documents & evidence")}</h3>

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="evidenceProvided"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Evidence provided")}</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        rows={3}
                        placeholder={t("One per line")}
                        className="resize-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="documentsProvided"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Documents received")}</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        rows={3}
                        placeholder={t("One per line")}
                        className="resize-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="pendingDocuments"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("Documents still needed")}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={3}
                      placeholder={t("One per line")}
                      className="resize-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          </div>

          <div className={cn("space-y-4", stepKey !== "review" && "hidden")}>
            <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-3">
              <h3 className="text-sm font-medium text-foreground">{t("Review before saving")}</h3>
              <dl className="grid gap-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">{t("Client")}</dt>
                  <dd className="font-medium">
                    {clients.find((c) => c.id === form.getValues("clientId"))?.name || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{t("Matter type")}</dt>
                  <dd className="font-medium capitalize">{form.getValues("matterType")}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{t("Court")}</dt>
                  <dd className="font-medium">{form.getValues("courtName")}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{t("District")}</dt>
                  <dd className="font-medium">{form.getValues("district")}</dd>
                </div>
              </dl>
              {form.getValues("clientBrief") ? (<p className="text-xs text-muted-foreground line-clamp-4">{form.getValues("clientBrief")}</p>) : null}
            </div>
          </div>

          <div className="sticky bottom-0 z-10 -mx-4 flex gap-3 border-t border-border bg-background px-4 py-3 sm:-mx-6 sm:px-6">
            {currentStep > 0 ? (<Button type="button" variant="outline" onClick={goBack} disabled={isSubmitting} className="flex-1">
                {t("Back")}
              </Button>) : null}
            {/* Separate keys, or the tap on "Next" also lands on the submit button that replaces it. */}
            {isLastStep ? (<Button key="save" type="submit" disabled={isSubmitting} className="flex-1">
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {isSubmitting ? t("Saving…") : t("Save matter")}
              </Button>) : (<Button key="next" type="button" onClick={() => void goNext()} className="flex-1">
                {t("Next")}
              </Button>)}
          </div>
        </form>
      </Form>
    </div>
  );
}
