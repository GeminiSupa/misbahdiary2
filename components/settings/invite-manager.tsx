"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { createInvitation, revokeInvitation } from "@/app/[locale]/(app)/settings/actions";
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
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { invitationFormSchema, type InvitationFormSchema } from "@/lib/validation/settings";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/time";
import { useT } from "#i18n";

type Invitation = {
  id: string;
  email: string;
  role: string;
  status: string;
  invitedBy: string | null;
  createdAt: string;
  expiresAt: string | null;
};

type InviteManagerProps = {
  invitations: Invitation[];
  canInvite?: boolean;
};

export function InviteManager({ invitations, canInvite = true }: InviteManagerProps) {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(invitationFormSchema),
    defaultValues: {
      email: "",
      role: "associate" as const,
    },
  });

  const onSubmit = async (values: InvitationFormSchema) => {
    setFormError(null);
    setIsSubmitting(true);

    const result = await createInvitation({
      email: values.email,
      role: values.role,
    });

    if (result.success) {
      form.reset({ email: "", role: "associate" });
      toast({
        title: "Invitation sent",
        description: `An invitation has been sent to ${values.email}. They will receive an email with the invitation link.`,
        variant: "success",
      });
      router.refresh();
      setIsSubmitting(false);
      return;
    }

    if (result.fieldErrors) {
      Object.entries(result.fieldErrors).forEach(([key, messages]) => {
        const message = messages?.[0];
        if (message) {
          form.setError(key as "email" | "role", {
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

  const handleRevoke = async (invitationId: string) => {
    const result = await revokeInvitation(invitationId);
    if (result.success) {
      toast({
        title: "Invitation revoked",
        description: "The invitation has been successfully revoked.",
        variant: "success",
      });
    } else {
      toast({
        title: "Error",
        description: result.message || "Failed to revoke invitation",
        variant: "destructive",
      });
    }
    router.refresh();
  };

  return (
    <div className="sap-card">
      <div className="sap-card-body space-y-3 sm:space-y-4">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-foreground">{t("Invite people")}</h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            {t("They get an email with a link to join your firm.")}
          </p>
        </div>

        {formError ? (<Alert variant="destructive">
            <AlertTitle>{t("Unable to send invitation")}</AlertTitle>
            <AlertDescription>{t.msg(formError)}</AlertDescription>
          </Alert>) : null}

        {!canInvite ? (<Alert>
            <AlertTitle>{t("Permission Required")}</AlertTitle>
            <AlertDescription>
              {t("Only Firm Owners and Principal Partners can send invitations to add new team members. Contact the Firm Owner to request access.")}
            </AlertDescription>
          </Alert>) : (<Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-[2fr_1fr] md:grid-cols-[2fr_1fr_auto]">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Email")}</FormLabel>
                    <FormControl>
                      <Input {...field} type="email" inputMode="email" placeholder={t("colleague@lawfirm.pk")} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Role")}</FormLabel>
                    <FormControl>
                      <NativeSelect {...field}>
                        <option value="principal_partner">{t("Principal / Partner")}</option>
                        <option value="associate">{t("Associate")}</option>
                        <option value="paralegal">{t("Paralegal")}</option>
                        <option value="of_counsel">{t("Of Counsel")}</option>
                        <option value="staff">{t("Staff")}</option>
                        <option value="client">{t("Client")}</option>
                      </NativeSelect>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex items-end sm:col-span-2 md:col-span-1">
                <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                  {isSubmitting ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : null}
                  <span>{t("Send invite")}</span>
                </Button>
              </div>
            </form>
          </Form>)}

        <div className="rounded-2xl border border-border/60 bg-background/70 overflow-hidden">
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("Email")}</TableHead>
                  <TableHead>{t("Role")}</TableHead>
                  <TableHead>{t("Status")}</TableHead>
                  <TableHead>{t("Sent")}</TableHead>
                  <TableHead>{t("Actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invitations.length > 0 ? (invitations.map((invite) => (
                    <TableRow key={invite.id}>
                      <TableCell>{invite.email}</TableCell>
                      <TableCell className="capitalize">{t(invite.role.replace("_", " "))}</TableCell>
                      <TableCell className="capitalize">{t(invite.status)}</TableCell>
                      <TableCell>{t.date(formatDate(invite.createdAt))}</TableCell>
                      <TableCell>
                        {invite.status === "pending" ? (<Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRevoke(invite.id)}
                           
                          >
                            {t("Revoke")}
                          </Button>) : (<span className="text-xs text-muted-foreground">—</span>)}
                      </TableCell>
                    </TableRow>
                  ))) : (<TableRow>
                    <TableCell colSpan={5} className="py-6 text-center text-sm text-muted-foreground">
                      {t("No invitations sent yet.")}
                    </TableCell>
                  </TableRow>)}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3 p-4">
            {invitations.length > 0 ? (invitations.map((invite) => (
                <div key={invite.id} className="rounded-lg border border-border/60 bg-card p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm text-foreground truncate">{invite.email}</p>
                      <p className="text-xs text-muted-foreground capitalize mt-0.5">
                        {t(invite.role.replace("_", " "))}
                      </p>
                    </div>
                    <span className="text-xs font-medium capitalize px-2 py-1 rounded bg-muted text-muted-foreground shrink-0">
                      {t(invite.status)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-border/40">
                    <span className="text-xs text-muted-foreground">
                      {t("Sent: {0}", [t.date(formatDate(invite.createdAt))])}
                    </span>
                    {invite.status === "pending" ? (<Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRevoke(invite.id)}
                        className="min-h-[44px] text-xs"
                      >
                        {t("Revoke")}
                      </Button>) : null}
                  </div>
                </div>
              ))) : (<div className="py-6 text-center text-sm text-muted-foreground">
                {t("No invitations sent yet.")}
              </div>)}
          </div>
        </div>
      </div>
    </div>
  );
}
