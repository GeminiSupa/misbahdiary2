import Link from "next/link";

export type MatterTeamMember = {
  id: string;
  name: string;
  firmRole?: string | null;
  assignmentRole?: string | null;
  courts: string[];
};

type MatterTeamCardProps = {
  members: MatterTeamMember[];
  client: { id: string | null; name: string; representation: string | null; representativeDetails: unknown };
};

const ROLE_LABEL: Record<string, string> = {
  junior: "Junior counsel",
  senior: "Senior counsel",
  staff: "Support staff",
};

export function MatterTeamCard({ members, client }: MatterTeamCardProps) {
  const represents =
    client.representation && client.representativeDetails && typeof client.representativeDetails === "object"
      ? (client.representativeDetails as { to_whom?: string }).to_whom
      : null;

  return (
    <section className="sap-card">
      <div className="sap-card-body md:p-5">
        <h2 className="text-base font-semibold sm:text-lg">People</h2>
        <ul className="divide-y divide-border">
          <li className="py-3 first:pt-0">
            <p className="text-sm text-muted-foreground">Client</p>
            {client.id ? (
              <Link href={`/clients/${client.id}`} className="font-medium text-primary hover:underline">
                {client.name}
              </Link>
            ) : (
              <p className="font-medium">{client.name}</p>
            )}
            {represents ? <p className="text-sm text-muted-foreground">Represents {represents}</p> : null}
          </li>
          {members.map((member) => {
            const role =
              (member.assignmentRole && (ROLE_LABEL[member.assignmentRole] ?? member.assignmentRole)) ||
              member.firmRole?.replace(/_/g, " ") ||
              "Assigned";
            return (
              <li key={member.id} className="py-3 last:pb-0">
                <p className="text-sm first-letter:uppercase text-muted-foreground">{role}</p>
                <p className="font-medium">{member.name}</p>
                {member.courts.length > 0 ? (
                  <p className="text-sm text-muted-foreground">{member.courts.join(", ")}</p>
                ) : null}
              </li>
            );
          })}
        </ul>
        {members.length === 0 ? (
          <p className="text-sm text-muted-foreground">No lawyers assigned. Use Edit above to assign someone.</p>
        ) : null}
      </div>
    </section>
  );
}
