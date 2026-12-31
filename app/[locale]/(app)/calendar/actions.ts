"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createNotificationsForRecipients, notifyClient } from "@/lib/server/notifications";
import { getRecipientIdsForPreference } from "@/lib/server/preferences";
import { sendClientEmail, sendFirmEmailByPreference } from "@/lib/server/notification-email";
import { scheduleValidationSchema, updateSchema } from "@/lib/validation/hearings";
import { publicError } from "@/lib/server/public-error";
import { getPlaceOfFirm } from "@/lib/server/firm-place";
import { formatDateTime, zoneDate, zoneInputToIso } from "@/lib/time";

export type HearingFormValues = z.infer<typeof scheduleValidationSchema>;

type ActionState = {
  success?: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function scheduleHearing(values: HearingFormValues): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const parsed = scheduleValidationSchema.safeParse(values);

  if (!parsed.success) {
    return {
      message: "Please check the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const payload = parsed.data;

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return { message: "You must belong to a firm before scheduling hearings." };
  }

  const { data: ownMatter } = await supabase
    .from("matters")
    .select("id")
    .eq("id", payload.matterId)
    .eq("firm_id", profile.firm_id)
    .maybeSingle();
  if (!ownMatter) {
    return { fieldErrors: { matterId: ["Choose a matter from the list."] } };
  }

  const { zone } = await getPlaceOfFirm(profile.firm_id);
  const scheduledAtIso = zoneInputToIso(payload.scheduledAt, zone);
  if (!scheduledAtIso) {
    return { fieldErrors: { scheduledAt: ["Enter a valid date and time."] } };
  }

  // "Hearing" is the ordinary case and is not stored.
  const kind = payload.kind && payload.kind !== "Hearing" ? payload.kind : null;
  const { data: insertedHearing, error: insertError } = await supabase
    .from("hearings")
    // Cast to any to avoid strict type mismatches between DB enums and app schema
    .insert({
      firm_id: profile.firm_id,
      matter_id: payload.matterId,
      scheduled_at: scheduledAtIso,
      duration_minutes: payload.durationMinutes,
      location: payload.location || null,
      status: payload.status as any,
      notes: payload.notes || null,
      ...(kind ? { kind } : {}),
    } as any)
    .select("id")
    .single();

  if (insertError || !insertedHearing) {
    return { message: publicError("Could not schedule the hearing", insertError) };
  }

  const { data: matterInfo } = await supabase
    .from("matters")
    .select("id, serial_number, case_number, court_name, assigned_attorneys, client_id")
    .eq("id", payload.matterId)
    .maybeSingle();

  if (!matterInfo) {
    return { message: "Linked matter not found." };
  }

  const assigned =
    Array.isArray(matterInfo.assigned_attorneys) && matterInfo.assigned_attorneys.length > 0
      ? (matterInfo.assigned_attorneys as string[])
      : [];
  const notifiedUsers = assigned.length > 0 ? assigned : [user.id];

  await supabase.from("calendar_events").upsert(
    {
      firm_id: profile.firm_id,
      matter_id: matterInfo.id,
      hearing_id: insertedHearing.id,
      event_type: "hearing",
      event_date: zoneDate(zone, scheduledAtIso),
      description: kind ?? `Hearing at ${matterInfo.court_name ?? "court"}`,
      notified_users: notifiedUsers,
      created_by: user.id,
    },
    { onConflict: "hearing_id" },
  );

  const recipients = await getRecipientIdsForPreference(
    supabase,
    profile.firm_id,
    "hearing_reminders",
  );

  await createNotificationsForRecipients({
    firmId: profile.firm_id,
    title: kind ? "New appointment" : "New hearing scheduled",
    message: `${kind ?? "Hearing"} for ${matterInfo.serial_number ?? matterInfo.case_number ?? "matter"} is set for ${formatDateTime(scheduledAtIso, zone)}.`,
    type: "hearing",
    link: "/calendar",
    relatedEntity: "hearing",
    relatedId: insertedHearing.id,
  }, recipients);

  // Email notifications (lawyers + client).
  const firmId = profile.firm_id;
  after(() =>
    sendFirmEmailByPreference({
      firmId,
      preference: "hearing_reminders",
      subject: kind ? `New appointment: ${kind}` : "New hearing scheduled",
      text: `${kind ? `An appointment (${kind})` : "A new hearing"} was scheduled for ${matterInfo.serial_number ?? matterInfo.case_number ?? "a matter"} on ${formatDateTime(scheduledAtIso, zone)}.`,
      linkPath: "/calendar",
    }),
  );
  if (matterInfo.client_id) {
    await notifyClient(String(matterInfo.client_id), { firmId, title: kind ? "New appointment" : "New hearing scheduled", message: formatDateTime(scheduledAtIso, zone), type: "hearing", link: "/client/dashboard" });
    after(() =>
      sendClientEmail({
        clientId: String(matterInfo.client_id),
        subject: kind ? "Appointment for your case" : "Hearing scheduled for your case",
        text: `${kind ? `An appointment (${kind})` : "A hearing"} was scheduled for your case on ${formatDateTime(scheduledAtIso, zone)}.`,
        linkPath: "/client/dashboard",
      }),
    );
  }

  revalidatePath("/calendar");
  revalidatePath("/cases");

  return { success: true };
}

export type HearingUpdateValues = z.infer<typeof updateSchema>;

export async function updateHearing(values: HearingUpdateValues): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const parsed = updateSchema.safeParse(values);

  if (!parsed.success) {
    return {
      message: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const payload = parsed.data;

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return { message: "Join or create a firm before updating hearings." };
  }

  const { data: ownMatter } = await supabase
    .from("matters")
    .select("id")
    .eq("id", payload.matterId)
    .eq("firm_id", profile.firm_id)
    .maybeSingle();
  if (!ownMatter) {
    return { fieldErrors: { matterId: ["Choose a matter from the list."] } };
  }

  const { zone } = await getPlaceOfFirm(profile.firm_id);
  const scheduledAtIso = zoneInputToIso(payload.scheduledAt, zone);
  if (!scheduledAtIso) {
    return { fieldErrors: { scheduledAt: ["Enter a valid date and time."] } };
  }

  const { error: updateError } = await supabase
    .from("hearings")
    .update({
      matter_id: payload.matterId,
      scheduled_at: scheduledAtIso,
      duration_minutes: payload.durationMinutes,
      location: payload.location || null,
      status: payload.status as any,
      notes: payload.notes || null,
    } as any)
    .eq("id", payload.hearingId)
    .eq("firm_id", profile.firm_id);

  if (updateError) {
    return { message: publicError("Could not update the hearing", updateError) };
  }

  const { data: matterInfo } = await supabase
    .from("matters")
    .select("id, serial_number, case_number, court_name, assigned_attorneys, client_id")
    .eq("id", payload.matterId)
    .maybeSingle();

  if (!matterInfo) {
    return { message: "Linked matter not found." };
  }

  const assigned =
    Array.isArray(matterInfo.assigned_attorneys) && matterInfo.assigned_attorneys.length > 0
      ? (matterInfo.assigned_attorneys as string[])
      : [];
  const notifiedUsers = assigned.length > 0 ? assigned : [user.id];

  await supabase.from("calendar_events").upsert(
    {
      firm_id: profile.firm_id,
      matter_id: matterInfo.id,
      hearing_id: payload.hearingId,
      event_type: "hearing",
      event_date: zoneDate(zone, scheduledAtIso),
      description: `Hearing at ${matterInfo.court_name ?? "court"}`,
      notified_users: notifiedUsers,
      created_by: user.id,
    },
    { onConflict: "hearing_id" },
  );

  const recipients = await getRecipientIdsForPreference(
    supabase,
    profile.firm_id,
    "hearing_reminders",
  );

  await createNotificationsForRecipients({
    firmId: profile.firm_id,
    title: "Hearing updated",
    message: `Hearing for ${matterInfo.serial_number ?? matterInfo.case_number ?? "matter"} has been updated to ${formatDateTime(scheduledAtIso, zone)}.`,
    type: "hearing",
    link: "/calendar",
    relatedEntity: "hearing",
    relatedId: payload.hearingId,
  }, recipients);

  const firmId = profile.firm_id;
  after(() =>
    sendFirmEmailByPreference({
      firmId,
      preference: "hearing_reminders",
      subject: "Hearing updated",
      text: `A hearing was updated for ${matterInfo.serial_number ?? matterInfo.case_number ?? "a matter"} to ${formatDateTime(scheduledAtIso, zone)}.`,
      linkPath: "/calendar",
    }),
  );
  if (matterInfo.client_id) {
    await notifyClient(String(matterInfo.client_id), { firmId, title: "Hearing updated", message: formatDateTime(scheduledAtIso, zone), type: "hearing", link: "/client/dashboard" });
    after(() =>
      sendClientEmail({
        clientId: String(matterInfo.client_id),
        subject: "Hearing updated for your case",
        text: `A hearing date/time was updated for your case to ${formatDateTime(scheduledAtIso, zone)}.`,
        linkPath: "/client/dashboard",
      }),
    );
  }

  revalidatePath("/calendar");
  revalidatePath("/cases");

  return { success: true };
}

export async function markHearingCompleted(hearingId: string): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return { message: "Join or create a firm before updating hearings." };
  }

  const { data: hearing } = await supabase
    .from("hearings")
    .select("id, matter_id")
    .eq("id", hearingId)
    .eq("firm_id", profile.firm_id)
    .maybeSingle();

  if (!hearing) {
    return { message: "Hearing not found." };
  }

  const { error: updateError } = await supabase
    .from("hearings")
    .update({ status: "completed" })
    .eq("id", hearingId)
    .eq("firm_id", profile.firm_id);

  if (updateError) {
    return { message: publicError("Could not update the hearing", updateError) };
  }

  if (hearing.matter_id) {
    await supabase
      .from("calendar_events")
      .update({ event_type: "follow_up", description: "Hearing completed" })
      .eq("hearing_id", hearingId)
      .eq("firm_id", profile.firm_id);
  }

  const { data: matterInfo } = await supabase
    .from("matters")
    .select("serial_number, case_number, assigned_attorneys")
    .eq("id", hearing.matter_id as string)
    .maybeSingle();

  const assigned =
    matterInfo && Array.isArray(matterInfo.assigned_attorneys) && matterInfo.assigned_attorneys.length > 0
      ? (matterInfo.assigned_attorneys as string[])
      : [];

  const recipients = await getRecipientIdsForPreference(
    supabase,
    profile.firm_id,
    "hearing_reminders",
  );

  const fallbackRecipients =
    recipients.length > 0 ? recipients : assigned.length > 0 ? assigned : [user.id];

  await createNotificationsForRecipients(
    {
      firmId: profile.firm_id,
      title: "Hearing marked complete",
      message: `Hearing for ${matterInfo?.serial_number ?? matterInfo?.case_number ?? "matter"} is now marked as completed.`,
      type: "hearing",
      link: "/calendar",
      relatedEntity: "hearing",
      relatedId: hearingId,
    },
    fallbackRecipients,
  );

  revalidatePath("/calendar");
  revalidatePath("/cases");

  return { success: true };
}

