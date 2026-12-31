"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { saveClient } from "@/app/[locale]/(app)/clients/actions";
import type { ClientFormValues } from "@/app/[locale]/(app)/clients/actions";
import {
  clientTypeOptions,
  clientRepresentationOptions,
  representativeCapacityOptions,
} from "@/lib/constants/clients";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFirmPlace } from "#firm-place";
import { PAKISTAN, countryName } from "@/lib/immigration/countries";
import { clientSchemaForForm, clientSchemaForFormAbroad, type ClientSchemaForForm } from "@/lib/validation/clients";
import { useT } from "#i18n";

type ClientFormProps = {
  initialClient?: ClientFormValues | null;
  initialPortalEnabled?: boolean;
  canSetPortalPassword?: boolean;
  onReset?: () => void;
  onSuccess?: () => void;
};

export function ClientForm({
  initialClient,
  initialPortalEnabled = false,
  canSetPortalPassword = false,
  onReset,
  onSuccess,
}: ClientFormProps) {
  const tr = useT();
  const { country: firmCountry } = useFirmPlace();
  const abroad = firmCountry !== PAKISTAN.code;
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [portalEnabled, setPortalEnabled] = useState(initialPortalEnabled);
  const [isPortalUpdating, setIsPortalUpdating] = useState(false);
  const [portalMessage, setPortalMessage] = useState<string | null>(null);
  const [portalError, setPortalError] = useState<string | null>(null);
  const [portalPassword, setPortalPassword] = useState("");
  const [portalConfirm, setPortalConfirm] = useState("");
  /** Off by default: access is usually handed off with a firm-set password (no Resend email required). */
  const [portalSendMagicLink, setPortalSendMagicLink] = useState(false);
  const [updatePortalPassword, setUpdatePortalPassword] = useState("");
  const [updatePortalConfirm, setUpdatePortalConfirm] = useState("");
  const [isPortalPasswordUpdating, setIsPortalPasswordUpdating] = useState(false);
  const [enablePortalOnCreate, setEnablePortalOnCreate] = useState(false);
  const prevPortalPasswordRef = useRef("");

  const form = useForm<ClientSchemaForForm>({
    resolver: zodResolver(abroad ? clientSchemaForFormAbroad : clientSchemaForForm),
    defaultValues: {
      id: initialClient?.id,
      type: initialClient?.type ?? "individual",
      fullName: initialClient?.fullName ?? "",
      fatherName: initialClient?.fatherName ?? "",
      organizationName: initialClient?.organizationName ?? "",
      email: initialClient?.email ?? "",
      phone: initialClient?.phone ?? "",
      cnic: initialClient?.cnic ?? "",
      address: initialClient?.address ?? "",
      city: initialClient?.city ?? "",
      province: initialClient?.province ?? "",
      country: initialClient?.country ?? countryName(firmCountry),
      notes: initialClient?.notes ?? "",
      representation: initialClient?.representation ?? "self",
      representativeToWhom: initialClient?.representativeToWhom ?? "",
      representativeCapacity: initialClient?.representativeCapacity ?? "",
    },
  });

  useEffect(() => {
    form.reset({
      id: initialClient?.id,
      type: initialClient?.type ?? "individual",
      fullName: initialClient?.fullName ?? "",
      fatherName: initialClient?.fatherName ?? "",
      organizationName: initialClient?.organizationName ?? "",
      email: initialClient?.email ?? "",
      phone: initialClient?.phone ?? "",
      cnic: initialClient?.cnic ?? "",
      address: initialClient?.address ?? "",
      city: initialClient?.city ?? "",
      province: initialClient?.province ?? "",
      country: initialClient?.country ?? countryName(firmCountry),
      notes: initialClient?.notes ?? "",
      representation: initialClient?.representation ?? "self",
      representativeToWhom: initialClient?.representativeToWhom ?? "",
      representativeCapacity: initialClient?.representativeCapacity ?? "",
    });
  }, [initialClient, form, firmCountry]);

  useEffect(() => {
    setPortalEnabled(initialPortalEnabled);
    setPortalMessage(null);
    setPortalError(null);
    setPortalPassword("");
    setPortalConfirm("");
    setPortalSendMagicLink(false);
    setUpdatePortalPassword("");
    setUpdatePortalConfirm("");
    setEnablePortalOnCreate(false);
    prevPortalPasswordRef.current = "";
  }, [initialPortalEnabled, initialClient?.id]);

  useEffect(() => {
    const t = portalPassword.trim();
    const prev = prevPortalPasswordRef.current.trim();
    if (t.length > 0 && prev.length === 0) {
      setPortalSendMagicLink(false);
    }
    if (t.length === 0 && prev.length > 0) {
      setPortalSendMagicLink(false);
    }
    prevPortalPasswordRef.current = portalPassword;
  }, [portalPassword]);

  const handleSubmit = async (values: ClientSchemaForForm) => {
    setFormError(null);
    setIsSubmitting(true);

    // Convert form values to match ClientFormValues type expected by saveClient
    const clientValues: ClientFormValues = {
      ...values,
      type: values.type ?? "individual",
      representation: values.representation ?? "self",
      organizationName: values.organizationName || undefined,
    };

    const result = await saveClient(clientValues);

    if (result.success) {
      const wasNew = !values.id;
      const newClientId = result.clientId;

      let portalChainError: string | null = null;
      if (wasNew && newClientId && enablePortalOnCreate && canSetPortalPassword) {
        const email = values.email?.trim();
        if (!email) {
          portalChainError = "Add a valid email address to enable the client portal.";
        } else {
          const p = portalPassword.trim();
          const c = portalConfirm.trim();
          if (!portalSendMagicLink) {
            if (!p || !c || p !== c) {
              portalChainError =
                'Set a matching portal password (min. 8 characters), or enable "Email a sign-in link as well".';
            }
          }
          if (!portalChainError) {
            const body =
              portalSendMagicLink && !(p && c && p === c)
                ? { sendMagicLink: true as const }
                : { password: p, sendMagicLink: portalSendMagicLink };
            try {
              const res = await fetch(`/api/lawyer/clients/${newClientId}/enable-portal`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
              });
              const payload = (await res.json().catch(() => ({}))) as { message?: string };
              if (!res.ok) {
                portalChainError = payload.message ?? "Could not enable client portal.";
              } else {
                setPortalMessage(payload.message ?? "Client portal enabled.");
                setPortalEnabled(true);
                setPortalPassword("");
                setPortalConfirm("");
                setPortalSendMagicLink(false);
              }
            } catch {
              portalChainError = "Could not enable client portal. Enable it from the client profile.";
            }
          }
        }
      }

      router.refresh();

      if (portalChainError) {
        if (newClientId) {
          form.setValue("id", newClientId);
        }
        setFormError(portalChainError);
        setIsSubmitting(false);
        return;
      }

      if (wasNew) {
        form.reset({
          type: "individual",
          fullName: "",
          fatherName: "",
          organizationName: "",
          email: "",
          phone: "",
          cnic: "",
          address: "",
          city: "",
          province: "",
          country: "Pakistan",
          notes: "",
          representation: "self",
          representativeToWhom: "",
          representativeCapacity: "",
        });
        setEnablePortalOnCreate(false);
      }
      onReset?.();
      onSuccess?.();
      setIsSubmitting(false);
      return;
    }

    if (result.fieldErrors) {
      Object.entries(result.fieldErrors).forEach(([key, messages]) => {
        const message = messages?.[0];
        if (message) {
          form.setError(key as keyof ClientSchemaForForm, {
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

  const formClientId = useWatch({ control: form.control, name: "id" });
  const isEditing = Boolean(initialClient?.id ?? formClientId);
  const representation = useWatch({ control: form.control, name: "representation" });
  const clientType = useWatch({ control: form.control, name: "type" });

  const handlePortalToggle = async (checked: boolean) => {
    if (!initialClient?.id && !formClientId) {
      return;
    }
    const portalClientId = initialClient?.id ?? formClientId;
    if (!portalClientId || isPortalUpdating) {
      return;
    }

    const previousValue = portalEnabled;
    setPortalMessage(null);
    setPortalError(null);

    const p = portalPassword.trim();
    const c = portalConfirm.trim();
    if (checked) {
      if (!portalSendMagicLink) {
        if (!p || !c || p !== c) {
          setPortalError(
            "Set a matching portal password (min. 8 characters), or enable \"Email a sign-in link as well\" to use email sign-in instead.",
          );
          return;
        }
      } else if (p || c) {
        if (!p || !c || p !== c) {
          setPortalError("Portal password and confirmation must match.");
          return;
        }
      }
    }

    setPortalEnabled(checked);
    setIsPortalUpdating(true);

    try {
      const endpoint = checked
        ? `/api/lawyer/clients/${portalClientId}/enable-portal`
        : `/api/lawyer/clients/${portalClientId}/disable-portal`;

      const enableBody = checked
        ? JSON.stringify(
            portalSendMagicLink && !(p && c && p === c)
              ? { sendMagicLink: true }
              : { password: p, sendMagicLink: portalSendMagicLink },
          )
        : undefined;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: checked ? { "Content-Type": "application/json" } : undefined,
        body: enableBody,
      });
      const payload = (await response.json().catch(() => ({}))) as { message?: string };

      if (!response.ok) {
        throw new Error(payload.message || "Could not update client portal access.");
      }

      if (checked) {
        setPortalMessage(payload.message ?? "Client portal enabled.");
        setPortalPassword("");
        setPortalConfirm("");
        setPortalSendMagicLink(false);
      } else {
        setPortalMessage("Client portal disabled.");
      }
      router.refresh();
    } catch (error) {
      setPortalEnabled(previousValue);
      setPortalError(error instanceof Error ? error.message : "Could not update client portal access.");
    } finally {
      setIsPortalUpdating(false);
    }
  };

  const handleUpdatePortalPassword = async () => {
    const pid = initialClient?.id ?? formClientId;
    if (!pid || isPortalPasswordUpdating) return;
    const a = updatePortalPassword.trim();
    const b = updatePortalConfirm.trim();
    if (!a || !b || a !== b) {
      setPortalError("New password and confirmation must match and cannot be empty.");
      return;
    }
    setPortalError(null);
    setPortalMessage(null);
    setIsPortalPasswordUpdating(true);
    try {
      const response = await fetch(`/api/lawyer/clients/${pid}/set-portal-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: a }),
      });
      const payload = (await response.json().catch(() => ({}))) as { message?: string };
      if (!response.ok) {
        throw new Error(payload.message || "Could not update portal password.");
      }
      setPortalMessage(payload.message ?? "Portal password updated.");
      setUpdatePortalPassword("");
      setUpdatePortalConfirm("");
      router.refresh();
    } catch (error) {
      setPortalError(error instanceof Error ? error.message : "Could not update portal password.");
    } finally {
      setIsPortalPasswordUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {formError && (<Alert variant="destructive">
          <AlertTitle>{tr("Could not save client")}</AlertTitle>
          <AlertDescription>{tr.msg(formError)}</AlertDescription>
        </Alert>)}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Client Type */}
          <div className="space-y-4 border-t border-border pt-5 first:border-t-0 first:pt-0">

            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{tr("Client type")}</FormLabel>
                  <FormControl>
                    <div className="flex flex-wrap gap-2">
                      {clientTypeOptions.map((option) => (
                        <button
                          type="button"
                          key={option.value}
                          onClick={() => field.onChange(option.value)}
                          className={cn(
                            "min-h-11 flex-1 rounded-lg border px-4 text-sm font-medium transition-colors",
                            field.value === option.value
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-input hover:bg-muted",
                          )}
                        >
                          {tr(option.label)}
                        </button>
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Basic Information */}
          <div className="space-y-4 border-t border-border pt-5 first:border-t-0 first:pt-0">
            <h3 className="font-semibold">{tr("Basic information")}</h3>

            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {tr("Full name")}
                  </FormLabel>
                  <FormControl>
                    <Input {...field} placeholder={tr("Zara Ahmed")} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {clientType === "individual" && (<FormField
                control={form.control}
                name="fatherName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{abroad ? tr("Father / guardian name (optional)") : tr("Father / guardian name")}</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder={tr("Malik Riaz")} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />)}

            {clientType === "organization" && (<FormField
                control={form.control}
                name="organizationName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {tr("Organization name")}
                    </FormLabel>
                    <FormControl>
                      <Input {...field} placeholder={tr("Khan & Co. Pvt Ltd")} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />)}
          </div>

          {/* Contact Information */}
          <div className="space-y-4 border-t border-border pt-5 first:border-t-0 first:pt-0">
                <h3 className="font-semibold">{tr("Contact")}</h3>

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {tr("Email")}
                    </FormLabel>
                    <FormControl>
                      <Input {...field} type="email" inputMode="email" placeholder={tr("client@example.com")} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {tr("Phone")}
                    </FormLabel>
                    <FormControl>
                      <Input {...field} type="tel" inputMode="tel" placeholder={firmCountry === "PK" ? "+92 300 1234567" : undefined} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Representation */}
          <div className="space-y-4 border-t border-border pt-5 first:border-t-0 first:pt-0">
            <h3 className="font-semibold">{tr("Representation")}</h3>

            <FormField
              control={form.control}
              name="representation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{tr("Representation type")}</FormLabel>
                  <FormControl>
                    <div className="flex flex-wrap gap-2">
                      {clientRepresentationOptions.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => field.onChange(option.value)}
                          className={cn(
                            "min-h-11 flex-1 rounded-lg border px-4 text-sm font-medium transition-colors",
                            field.value === option.value
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-input hover:bg-muted",
                          )}
                        >
                          {tr(option.label)}
                        </button>
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {representation === "representative" && (<div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="representativeToWhom"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{tr("Represents")}</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder={tr("ABC Holdings")} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="representativeCapacity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{tr("Capacity")}</FormLabel>
                      <FormControl>
                        <NativeSelect {...field}>
                          <option value="">{tr("Select capacity")}</option>
                          {representativeCapacityOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {tr(option.label)}
                            </option>
                          ))}
                        </NativeSelect>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>)}
          </div>

          {/* Identification & Location */}
          <div className="space-y-4 border-t border-border pt-5 first:border-t-0 first:pt-0">
            <h3 className="font-semibold">{tr("Identification & location")}</h3>

            <div className="grid gap-4 md:grid-cols-3">
              <FormField
                control={form.control}
                name="cnic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {tr("CNIC / ID")}
                    </FormLabel>
                    <FormControl>
                      <Input {...field} inputMode="numeric" placeholder="3520212345678" maxLength={13} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{tr("City")}</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder={tr("Lahore")} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="province"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{tr("Province")}</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder={tr("Punjab")} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{tr("Country")}</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder={tr("Pakistan")} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{abroad ? tr("Address (optional)") : tr("Address")}</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={2}
                      placeholder={tr("Office #12, Jinnah Avenue, Islamabad")}
                      className="resize-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Additional Notes */}
          <div className="space-y-4 border-t border-border pt-5 first:border-t-0 first:pt-0">
            <h3 className="font-semibold">{tr("Additional information")}</h3>

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{tr("Notes")}</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={3}
                      placeholder={tr("Key preferences, recent communication, billing instructions...")}
                      className="resize-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {!isEditing && canSetPortalPassword ? (<>
              <div className="space-y-4 border-t border-border pt-5 first:border-t-0 first:pt-0">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="enable-portal-on-create"
                    checked={enablePortalOnCreate}
                    onCheckedChange={(v) => setEnablePortalOnCreate(v === true)}
                  />
                  <div className="space-y-1">
                    <label htmlFor="enable-portal-on-create" className="text-sm font-medium text-foreground cursor-pointer">
                      {tr("Enable client portal when saving")}
                    </label>
                    <p className="text-sm text-muted-foreground">
                      {tr("Set a login email above, then choose a password to share with the client (or send a login email). They only see their own matters and hearings.")}
                    </p>
                  </div>
                </div>
                {enablePortalOnCreate ? (<div className="space-y-4 rounded-lg bg-muted p-4">
                    <p className="text-sm text-muted-foreground">
                      {tr.rich("The client signs in with the <0>email</0> on this form and the password below (or the link we email, if you enable it).", [(children) => <strong>{children}</strong>])}
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1">
                        <label className="text-sm text-muted-foreground" htmlFor="portal-password-new">
                          {tr("Portal password")}
                        </label>
                        <Input
                          id="portal-password-new"
                          type="password"
                          autoComplete="new-password"
                          value={portalPassword}
                          onChange={(e) => setPortalPassword(e.target.value)}
                          placeholder={tr("Min. 8 characters")}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-sm text-muted-foreground" htmlFor="portal-confirm-new">
                          {tr("Confirm password")}
                        </label>
                        <Input
                          id="portal-confirm-new"
                          type="password"
                          autoComplete="new-password"
                          value={portalConfirm}
                          onChange={(e) => setPortalConfirm(e.target.value)}
                          placeholder={tr("Repeat password")}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="portal-send-magic-new"
                        checked={portalSendMagicLink}
                        onCheckedChange={(v) => setPortalSendMagicLink(v === true)}
                      />
                      <label htmlFor="portal-send-magic-new" className="text-sm text-muted-foreground cursor-pointer">
                        {tr("Email a sign-in link as well")}
                      </label>
                    </div>
                  </div>) : null}
              </div>
            </>) : null}

          {isEditing ? (<>
              <div className="space-y-4 border-t border-border pt-5 first:border-t-0 first:pt-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-semibold">{tr("Client portal {0}", [portalEnabled ? tr("(on)") : tr("(off)")])}</h3>
                    <p className="text-sm text-muted-foreground">
                      {tr("Allow this client to log in and view their case details.")}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isPortalUpdating}
                    onClick={() => void handlePortalToggle(!portalEnabled)}
                    className="min-w-[90px]"
                  >
                    {isPortalUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    {portalEnabled ? tr("Turn off") : tr("Turn on")}
                  </Button>
                </div>
                {!portalEnabled && canSetPortalPassword ? (<div className="space-y-4 rounded-lg bg-muted p-4">
                    <p className="text-sm font-medium text-foreground">{tr("Portal password (recommended)")}</p>
                    <p className="text-sm text-muted-foreground">
                      {tr.rich("Set a password and share it securely with the client — they sign in at <0>/client-login</0> with this email and password. Or enable \"Email a sign-in link as well\" to use email sign-in instead of (or in addition to) a password.", [(children) => <strong>{children}</strong>])}
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1">
                        <label className="text-sm text-muted-foreground" htmlFor="portal-password">
                          {tr("Password")}
                        </label>
                        <Input
                          id="portal-password"
                          type="password"
                          autoComplete="new-password"
                          value={portalPassword}
                          onChange={(e) => setPortalPassword(e.target.value)}
                          placeholder={tr("Min. 8 characters")}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-sm text-muted-foreground" htmlFor="portal-confirm">
                          {tr("Confirm password")}
                        </label>
                        <Input
                          id="portal-confirm"
                          type="password"
                          autoComplete="new-password"
                          value={portalConfirm}
                          onChange={(e) => setPortalConfirm(e.target.value)}
                          placeholder={tr("Repeat password")}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="portal-send-magic"
                        checked={portalSendMagicLink}
                        onCheckedChange={(v) => setPortalSendMagicLink(v === true)}
                      />
                      <label htmlFor="portal-send-magic" className="text-sm text-muted-foreground cursor-pointer">
                        {tr("Email a sign-in link as well")}
                      </label>
                    </div>
                  </div>) : null}
                {portalEnabled && canSetPortalPassword ? (<div className="space-y-4 rounded-lg bg-muted p-4">
                    <p className="text-sm font-medium text-foreground">{tr("Update portal password")}</p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1">
                        <label className="text-sm text-muted-foreground" htmlFor="update-portal-pw">
                          {tr("New password")}
                        </label>
                        <Input
                          id="update-portal-pw"
                          type="password"
                          autoComplete="new-password"
                          value={updatePortalPassword}
                          onChange={(e) => setUpdatePortalPassword(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-sm text-muted-foreground" htmlFor="update-portal-pw2">
                          {tr("Confirm")}
                        </label>
                        <Input
                          id="update-portal-pw2"
                          type="password"
                          autoComplete="new-password"
                          value={updatePortalConfirm}
                          onChange={(e) => setUpdatePortalConfirm(e.target.value)}
                        />
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={isPortalPasswordUpdating}
                      onClick={() => void handleUpdatePortalPassword()}
                    >
                      {isPortalPasswordUpdating ? (<>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          {tr("Updating")}
                        </>) : (tr("Update password"))}
                    </Button>
                  </div>) : null}
                {portalMessage ? <p className="text-sm text-success">{tr.msg(portalMessage)}</p> : null}
                {portalError ? <p className="text-sm text-destructive">{tr.msg(portalError)}</p> : null}
              </div>
            </>) : null}

          {/* Submit Button */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
              {isSubmitting ? (<>
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  <span>{isEditing ? tr("Saving…") : tr("Adding…")}</span>
                </>) : (<>
                  <span>{isEditing ? tr("Save changes") : tr("Add client")}</span>
                </>)}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
