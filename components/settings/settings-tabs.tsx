"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ProfileSettingsForm } from "@/components/settings/profile-settings-form";
import { NotificationSettingsForm } from "@/components/settings/notification-settings-form";
import { FirmSettingsCard } from "@/components/settings/firm-settings-card";
import { TeamManagement } from "@/components/settings/team-management";
import { BillingSettingsForm } from "@/components/settings/billing-settings-form";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { AccountActions } from "@/components/settings/account-actions";
import { NativeSelect } from "@/components/ui/native-select";
import { Bell, Building2, CreditCard, Settings, User, Users } from "lucide-react";
import type { NotificationPreferencesSchema } from "@/lib/validation/settings";
import { FirmPlaceCard } from "@/components/settings/firm-place-card";
import { useT } from "#i18n";

type InviteRow = {
  id: string;
  email: string;
  role: string;
  status: string;
  invitedBy: string | null;
  createdAt: string;
  expiresAt: string | null;
};

type StaffRowDisplay = {
  userId: string;
  role: string;
  assignedCourts: string[];
  assignedDistricts: string[];
  name: string;
  email: string;
};

type TeamMemberDisplay = {
  id: string;
  name: string;
  email: string;
  role: string | null;
  createdBy?: { id: string; name: string; } | null;
};

type SettingsTabsProps = {
  profileInitial: {
    fullName: string;
    phone: string;
    languagePreference: "en" | "ur";
  };
  firmInitial: {
    name: string;
    contactEmail: string;
    contactPhone: string;
    address: string;
  };
  canEditFirm: boolean;
  notificationInitial: NotificationPreferencesSchema;
  billingInitial?: {
    invoicePrefix: string;
    invoiceNumberFormat: "YYYY-####" | "####" | "INV-YYYY-####" | "INV-####";
    nextInvoiceNumber: number;
    defaultPaymentTermsDays: number;
    defaultCurrency: string;
    salesTaxRate: number;
    salesTaxLabel: string;
    taxRegistrationNumber: string | null;
    salesTaxRegistrationNumber: string | null;
    paymentMethods: string[];
    bankName: string | null;
    accountTitle: string | null;
    accountNumber: string | null;
    iban: string | null;
    swiftCode: string | null;
    branchCode: string | null;
    branchAddress: string | null;
    invoiceFooter: string | null;
    invoiceNotes: string | null;
    autoGenerateInvoiceNumber: boolean;
  };
  canEditBilling: boolean;
  inviteRows: InviteRow[];
  staffRows: StaffRowDisplay[];
  teamMembers: TeamMemberDisplay[];
  canManageStaff: boolean;
  canInvite: boolean;
  currentUserRole: string | null;
  currentUserId: string;
  firmOwnerId: string | null;
};

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "firm", label: "Firm", icon: Building2 },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "team", label: "Team", icon: Users },
  { id: "billing", label: "Invoices and bank details", icon: CreditCard },
  { id: "account", label: "Account", icon: Settings },
];

export function SettingsTabs({
  profileInitial,
  firmInitial,
  canEditFirm,
  notificationInitial,
  billingInitial,
  canEditBilling,
  inviteRows,
  staffRows,
  teamMembers,
  canManageStaff,
  canInvite,
  currentUserRole,
  currentUserId,
  firmOwnerId,
}: SettingsTabsProps) {
  const t = useT();
  const [activeTab, setActiveTab] = useState<string>("profile");

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="sm:hidden">
        <NativeSelect aria-label={t("Settings section")} value={activeTab} onChange={(event) => setActiveTab(event.target.value)}>
          {TABS.map((tab) => (
            <option key={tab.id} value={tab.id}>
              {t(tab.label)}
            </option>
          ))}
        </NativeSelect>
      </div>
      <div className="hidden flex-wrap gap-1 sm:flex">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors",
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {t(tab.label)}
            </button>
          );
        })}
      </div>

      {/* Content panel */}
      <div className="w-full">
        {activeTab === "profile" && (<ProfileSettingsForm initialValues={profileInitial} />)}

        {activeTab === "firm" && (<div className="space-y-4"><FirmSettingsCard initialValues={firmInitial} canEdit={canEditFirm} /><FirmPlaceCard canEdit={canEditFirm} />
          </div>)}

        {activeTab === "notifications" && (<NotificationSettingsForm initialValues={notificationInitial} />)}

        {activeTab === "team" && (<TeamManagement
            teamMembers={teamMembers}
            invitations={inviteRows}
            staffMembers={staffRows}
            canManageTeam={canManageStaff}
            canInvite={canInvite}
            currentUserRole={currentUserRole}
            currentUserId={currentUserId}
            firmOwnerId={firmOwnerId}
          />)}

        {activeTab === "billing" && (<BillingSettingsForm 
            initialValues={billingInitial || {
              invoicePrefix: "INV",
              invoiceNumberFormat: "YYYY-####",
              nextInvoiceNumber: 1,
              defaultPaymentTermsDays: 30,
              defaultCurrency: "PKR",
              salesTaxRate: 18.0,
              salesTaxLabel: "GST",
              taxRegistrationNumber: null,
              salesTaxRegistrationNumber: null,
              paymentMethods: ["Bank Transfer", "Cash", "Cheque"],
              bankName: null,
              accountTitle: null,
              accountNumber: null,
              iban: null,
              swiftCode: null,
              branchCode: null,
              branchAddress: null,
              invoiceFooter: null,
              invoiceNotes: "Payment should be made within the specified due date.",
              autoGenerateInvoiceNumber: true,
            }} 
            canEdit={canEditBilling} 
          />)}

        {activeTab === "account" && (<div className="divide-y divide-border rounded-xl border border-border bg-card">
            <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">{t("Sign out")}</p>
                <p className="text-sm text-muted-foreground">{t("On this device only.")}</p>
              </div>
              <SignOutButton variant="outline" className="w-full sm:w-auto" />
            </div>
            <AccountActions isFirmOwner={Boolean(firmOwnerId && firmOwnerId === currentUserId)} />
          </div>)}
      </div>
    </div>
  );
}

