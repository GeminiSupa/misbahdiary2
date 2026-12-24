"use client";

import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppPageSection } from "@/components/layout/app-page-shell";
import { InviteManager } from "./invite-manager";
import { StaffManager } from "./staff-manager";
import { EditTeamMemberSheet } from "./edit-team-member-sheet";
import { DeleteTeamMemberButton } from "./delete-team-member-button";
import { useT } from "#i18n";

type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: string | null;
  createdBy?: { id: string; name: string } | null;
};

type Invitation = {
  id: string;
  email: string;
  role: string;
  status: string;
  invitedBy: string | null;
  createdAt: string;
  expiresAt: string | null;
};

type StaffMember = {
  userId: string;
  name: string;
  email: string;
  role: string;
  assignedCourts: string[];
  assignedDistricts: string[];
};

type TeamManagementProps = {
  teamMembers: TeamMember[];
  invitations: Invitation[];
  staffMembers: StaffMember[];
  canManageTeam: boolean;
  canInvite: boolean;
  currentUserRole: string | null;
  currentUserId: string;
  firmOwnerId: string | null;
};

const ROLE_INFO: Record<string, { label: string; description: string }> = {
  principal_partner: { label: "Principal Partner", description: "You see every matter and can manage the team." },
  associate: { label: "Associate", description: "You see matters you created or are assigned to." },
  of_counsel: { label: "Of Counsel", description: "You see matters you created or are assigned to." },
  paralegal: { label: "Paralegal", description: "You see matters you are assigned to." },
  staff: { label: "Staff", description: "You see matters you are assigned to." },
  client: { label: "Client", description: "Sees only their own matters." },
};

const roleInfo = (role: string | null) => ROLE_INFO[role ?? "staff"] ?? ROLE_INFO.staff;

export function TeamManagement({
  teamMembers,
  invitations,
  staffMembers,
  canManageTeam,
  canInvite,
  currentUserRole,
  currentUserId,
  firmOwnerId,
}: TeamManagementProps) {
  const t = useT();
  const myRole = roleInfo(currentUserRole);

  return (
    <div className="space-y-4">
      <AppPageSection>
        <h2 className="font-semibold">{t("Team ({0})", [teamMembers.length])}</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {t("Your role is {0}. {1}", [t(myRole.label), t(myRole.description)])}
        </p>
        <ul className="mt-3 divide-y divide-border border-t border-border">
          {teamMembers.map((member) => (
            <li key={member.id} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {member.name}
                  {member.id === currentUserId ? t(" (you)") : ""}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {member.id === firmOwnerId ? t("Firm owner") : t(roleInfo(member.role).label)}
                </p>
                <p className="truncate text-sm text-muted-foreground">{member.email}</p>
              </div>
              {canManageTeam ? (<div className="flex shrink-0 items-center gap-1">
                  <EditTeamMemberSheet
                    member={member}
                    currentUserId={currentUserId}
                    firmOwnerId={firmOwnerId}
                    trigger={
                      <Button variant="ghost" size="icon" aria-label={t("Edit {0}", [member.name])}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                    }
                  />
                  <DeleteTeamMemberButton member={member} currentUserId={currentUserId} firmOwnerId={firmOwnerId} />
                </div>) : null}
            </li>
          ))}
        </ul>
        {!canInvite ? (<p className="border-t border-border pt-3 text-sm text-muted-foreground">
            {t("Only the firm owner and principal partners can invite people.")}
          </p>) : null}
      </AppPageSection>

      {canInvite ? <InviteManager invitations={invitations} canInvite={canInvite} /> : null}
      {canManageTeam ? <StaffManager staff={staffMembers} teamMembers={teamMembers} canEdit={canManageTeam} /> : null}
    </div>
  );
}
