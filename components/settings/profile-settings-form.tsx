"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { updateProfileSettings, changePassword } from "@/app/(app)/settings/actions";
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
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Phone, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { profileFormSchema, changePasswordSchema, type ProfileFormSchema } from "@/lib/validation/settings";
import { useToast } from "@/hooks/use-toast";
import type { z } from "zod";

type ProfileSettingsFormProps = {
  initialValues: {
    fullName: string;
    phone: string | null;
    languagePreference: "en" | "ur";
  };
};

export function ProfileSettingsForm({ initialValues }: ProfileSettingsFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: initialValues.fullName,
      phone: initialValues.phone ?? "",
      languagePreference: initialValues.languagePreference ?? "en",
    },
  });

  const passwordForm = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: ProfileFormSchema) => {
    setFormError(null);
    setFormSuccess(null);
    setIsSubmitting(true);

    const result = await updateProfileSettings({
      fullName: values.fullName,
      phone: values.phone,
      languagePreference: values.languagePreference,
    });

    if (result.success) {
      setFormSuccess("Profile updated successfully!");
      toast({
        title: "Profile updated",
        description: "Your profile has been successfully updated.",
        variant: "success",
      });
      router.refresh();
      setTimeout(() => setFormSuccess(null), 3000);
      setIsSubmitting(false);
      return;
    }

    if (result.fieldErrors) {
      Object.entries(result.fieldErrors).forEach(([key, messages]) => {
        const message = messages?.[0];
        if (message) {
          form.setError(key as "fullName" | "phone" | "languagePreference", {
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

  const onPasswordSubmit = async (values: z.infer<typeof changePasswordSchema>) => {
    setPasswordError(null);
    setIsChangingPassword(true);

    const result = await changePassword({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
      confirmPassword: values.confirmPassword,
    });

    if (result.success) {
      passwordForm.reset();
      setFormSuccess("Password changed successfully!");
      toast({
        title: "Password changed",
        description: "Your password has been successfully changed. A confirmation email has been sent.",
        variant: "success",
      });
      router.refresh();
      setTimeout(() => setFormSuccess(null), 3000);
      setIsChangingPassword(false);
      return;
    }

    if (result.fieldErrors) {
      Object.entries(result.fieldErrors).forEach(([key, messages]) => {
        const message = messages?.[0];
        if (message) {
          passwordForm.setError(key as "currentPassword" | "newPassword" | "confirmPassword", {
            type: "server",
            message,
          });
        }
      });
    }

    if (result.message) {
      setPasswordError(result.message);
    }

    setIsChangingPassword(false);
  };

  return (
    <div className="sap-card">
      <div className="sap-card-body space-y-4 sm:space-y-6">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-semibold">Your profile</h2>
        </div>

        {formError && (
          <Alert variant="destructive">
            <AlertTitle>Unable to update profile</AlertTitle>
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        {formSuccess && (
          <Alert className="border-success/40 bg-success-soft">
            <CheckCircle2 className="h-4 w-4 text-success" />
            <AlertDescription className="text-success">
              {formSuccess}
            </AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
            {/* Your details - Compact SAP Fiori style */}
            <div className="space-y-3 sm:space-y-4">
              <h3 className="font-semibold">Personal Information</h3>

              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Full name
                    </FormLabel>
                    <FormControl>
                      <Input {...field} />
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
                      Phone
                    </FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="+92 300 1234567" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* SAP Fiori-style action bar - Mobile optimized */}
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 pt-3 sm:pt-4 border-t border-border/60">
              <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                    <span>Saving…</span>
                  </>
                ) : (
                  <>
                    <span>Save changes</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>

        <Separator className="my-4 sm:my-6" />

        {/* Password Change Section - Compact */}
        <div className="space-y-3 sm:space-y-4">
          <h3 className="font-semibold">Change password</h3>

          {passwordError && (
            <Alert variant="destructive">
              <AlertTitle>Unable to change password</AlertTitle>
              <AlertDescription>{passwordError}</AlertDescription>
            </Alert>
          )}

          <Form {...passwordForm}>
            <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
                  <FormField
                    control={passwordForm.control}
                    name="currentPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Current password
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              type={showCurrentPassword ? "text" : "password"}
                              {...field}
                              className="pr-12"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label="Show or hide password"
                              className="absolute right-0 top-1/2 -translate-y-1/2"
                              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                            >
                              {showCurrentPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={passwordForm.control}
                      name="newPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            New password
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                type={showNewPassword ? "text" : "password"}
                                {...field}
                                className="pr-12"
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Show or hide password"
                                className="absolute right-0 top-1/2 -translate-y-1/2"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                              >
                                {showNewPassword ? (
                                  <EyeOff className="h-4 w-4" />
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </FormControl>
                          <FormDescription className="text-sm">
                            Must be at least 8 characters with uppercase, lowercase, and number.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={passwordForm.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Repeat new password
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                type={showConfirmPassword ? "text" : "password"}
                                {...field}
                                className="pr-12"
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Show or hide password"
                                className="absolute right-0 top-1/2 -translate-y-1/2"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              >
                                {showConfirmPassword ? (
                                  <EyeOff className="h-4 w-4" />
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button
                      type="submit"
                      disabled={isChangingPassword}
                      variant="outline"
                      className="w-full sm:w-auto"
                    >
                      {isChangingPassword ? (
                        <>
                          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                          <span>Changing…</span>
                        </>
                      ) : (
                        <>
                          <span>Change password</span>
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
      </div>
    </div>
  );
}
