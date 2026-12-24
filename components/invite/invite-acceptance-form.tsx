"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { acceptInvitation } from "@/app/[locale]/invite/[token]/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { useT } from "#i18n";

type InviteAcceptanceFormProps = {
  token: string;
  email: string;
  roleLabel: string;
};

export function InviteAcceptanceForm({ token, email, roleLabel }: InviteAcceptanceFormProps) {
  const t = useT();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const handleSubmit = (formData: FormData) => {
    setFormError(null);
    setFormSuccess(null);

    formData.append("token", token);

    startTransition(async () => {
      const result = await acceptInvitation(formData);

      if (result.fieldErrors) {
        setFormError(result.message ?? "Please review the highlighted fields.");
        return;
      }

      if (!result.success) {
        setFormError(result.message ?? "Something went wrong. Please try again.");
        return;
      }

      if (result.message) {
        setFormSuccess(result.message);
      } else {
        setFormSuccess("Invitation accepted successfully.");
      }

      if (result.redirectTo) {
        router.replace(result.redirectTo);
        router.refresh();
      }
    });
  };

  return (
    <form action={handleSubmit} className="space-y-4">
      {formError ? (<Alert variant="destructive">
          <AlertTitle>{t("Unable to accept invitation")}</AlertTitle>
          <AlertDescription>{t.msg(formError)}</AlertDescription>
        </Alert>) : null}

      {formSuccess ? (<Alert>
          <AlertTitle>{t("Success")}</AlertTitle>
          <AlertDescription>{t.msg(formSuccess)}</AlertDescription>
        </Alert>) : null}

      <div className="grid gap-4 rounded-lg bg-muted p-4 sm:grid-cols-2">
        <div>
          <span className="text-sm text-muted-foreground">
            {t("Email address")}
          </span>
          <p className="font-medium text-foreground">{email}</p>
        </div>
        <div>
          <span className="text-sm text-muted-foreground">
            {t("Role")}
          </span>
          <p className="font-medium text-foreground">{t(roleLabel)}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="fullName" className="text-sm font-medium text-foreground">
            {t("Full name")}
          </label>
          <Input id="fullName" name="fullName" autoComplete="name" placeholder={t("Your full name")} required />
        </div>
        <div className="space-y-2">
          <label htmlFor="phone" className="text-sm font-medium text-foreground">
            {t("Contact number (optional)")}
          </label>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+92 300 1234567" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium text-foreground">
            {t("Password")}
          </label>
          <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} />
        </div>
        <div className="space-y-2">
          <label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">
            {t("Confirm password")}
          </label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
          />
        </div>
      </div>

      <input type="hidden" name="languagePreference" value="en" />

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : null}
        <span>{t("Join the firm")}</span>
      </Button>
    </form>
  );
}

