"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { OnboardingPayload } from "@/app/[locale]/onboarding/actions";
import { completeOnboarding } from "@/app/[locale]/onboarding/actions";
import { Loader2 } from "lucide-react";
import { onboardingSchema } from "@/lib/validation/onboarding";
import { NativeSelect } from "@/components/ui/native-select";
import { COUNTRIES, US_ZONES, placeOfZone } from "@/lib/immigration/countries";
import { useT } from "#i18n";

type OnboardingFormProps = {
  defaultValues: Partial<OnboardingPayload>;
};

export function OnboardingForm({ defaultValues }: OnboardingFormProps) {
  const t = useT();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [practiceType, setPracticeType] = useState<"firm" | "solo">("firm");
  const isSolo = practiceType === "solo";

  // Solo advocates don't need to invent a firm name: derive it from their name.
  const submitForm = (event: React.FormEvent<HTMLFormElement>) => {
    if (isSolo) {
      const name = form.getValues("fullName").trim();
      form.setValue("firmName", name ? `${name} (Advocate)` : "", { shouldValidate: false });
    }
    return form.handleSubmit(handleSubmit)(event);
  };

  const form = useForm<OnboardingPayload>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      firmName: defaultValues.firmName ?? "",
      contactEmail: defaultValues.contactEmail ?? "",
      contactPhone: defaultValues.contactPhone ?? "",
      fullName: defaultValues.fullName ?? "",
      country: defaultValues.country ?? "PK",
      zone: US_ZONES[0][0],
    },
  });

  const country = useWatch({ control: form.control, name: "country" });

  // A first guess from the clock of the device. Set after loading, because the server cannot know it.
  const { getFieldState, setValue } = form;
  useEffect(() => {
    const guess = placeOfZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    if (!guess || getFieldState("country").isDirty) return;
    setValue("country", guess.country);
    setValue("zone", guess.zone);
  }, [getFieldState, setValue]);

  const handleSubmit = async (values: OnboardingPayload) => {
    setFormError(null);
    setIsSubmitting(true);

    const result = await completeOnboarding(values);

    if (result.success) {
      router.replace("/dashboard");
      router.refresh();
      return;
    }

    if (result.fieldErrors) {
      Object.entries(result.fieldErrors).forEach(([key, messages]) => {
        const message = messages?.[0];
        if (message) {
          form.setError(key as keyof OnboardingPayload, {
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
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("Set up your practice")}</h1>
        <p className="mt-1.5 text-muted-foreground">{t("You can change all of this later in Settings.")}</p>
      </div>

      {formError && (<Alert variant="destructive">
          <AlertTitle>{t("Unable to finish setup")}</AlertTitle>
          <AlertDescription>{t.msg(formError)}</AlertDescription>
        </Alert>)}

      <Form {...form}>
        <form onSubmit={submitForm} className="space-y-6">
          {/* Firm Information */}
          <div className="space-y-4">

            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t("How do you practise?")}>
              {(
                [
                  { value: "firm", label: "Law firm / chambers" },
                  { value: "solo", label: "Solo advocate" },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={practiceType === option.value}
                  onClick={() => setPracticeType(option.value)}
                  className={`min-h-12 rounded-lg border px-3 text-sm font-medium transition-colors ${
                    practiceType === option.value
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t(option.label)}
                </button>
              ))}
            </div>

            {isSolo ? (<p className="text-xs text-muted-foreground">
                {t("We'll use your name as your practice name. You can change it later in Settings.")}
              </p>) : null}

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Where you practise")}</FormLabel>
                    <FormControl>
                      <NativeSelect {...field}>
                        {COUNTRIES.map((option) => <option key={option.code} value={option.code}>{t(option.name)}</option>)}
                      </NativeSelect>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {country === "US" ? (<FormField
                  control={form.control}
                  name="zone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("Time zone")}</FormLabel>
                      <FormControl>
                        <NativeSelect {...field}>
                          {US_ZONES.map(([zone, label]) => <option key={zone} value={zone}>{t(label)}</option>)}
                        </NativeSelect>
                      </FormControl>
                    </FormItem>
                  )}
                />) : null}
            </div>
            {country !== "PK" ? (<p className="text-sm text-muted-foreground">
                {t("Lawyer Diary supports immigration and asylum lawyers here. Dates, court times and amounts follow this country.")}
              </p>) : null}

            <FormField
              control={form.control}
              name="firmName"
              render={({ field }) => (
                <FormItem className={isSolo ? "hidden" : undefined}>
                  <FormLabel>
                    {t("Firm name")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder={t("Khan & Associates")}
                      autoComplete="organization"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="contactEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("Contact email")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="email"
                        placeholder={t("contact@lawfirm.pk")}
                        autoComplete="email"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="contactPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("Contact number")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="tel"
                        placeholder={country === "PK" ? "+92 300 1234567" : undefined}
                        autoComplete="tel"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>


          {/* Personal Information */}
          <div className="space-y-4">

            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("Your full name")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder={t("Adv. Ayesha Khan")}
                      autoComplete="name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <p className="text-sm text-muted-foreground">
              {t("You will be the firm's owner. Invite your team from Settings when you are ready.")}
            </p>
          </div>


          <div className="flex justify-end gap-3 pt-2">
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? (<>
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  <span>{t("Setting up...")}</span>
                </>) : (<>
                  <span>{t("Open my diary")}</span>
                </>)}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
