import "server-only";
import { createAuthenticatedSupabaseClient } from "@/lib/supabase/server";

type Database = Awaited<ReturnType<typeof createAuthenticatedSupabaseClient>>;

export async function listApplications(db: Database, userId: string) {
  const { data, error } = await db.from("job_applications").select(
    "id,company,job_title,requisition_reference,application_date,source_kind,source_label,source_url,discovery_job_id,cv_version_id,cv_version_number,submitted_materials,status,notes,job_description_snapshot,next_action,next_action_date,created_at,updated_at",
  ).eq("user_id", userId).order("application_date", { ascending: false });
  if (error) throw error;
  return data;
}

export async function listApplicationHistory(db: Database, userId: string, applicationIds: string[]) {
  if (!applicationIds.length) return [];
  const { data, error } = await db.from("job_application_status_history")
    .select("id,application_id,from_status,to_status,event_type,reason,changed_at")
    .eq("user_id", userId).in("application_id", applicationIds)
    .order("changed_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function createApplication(db: Database, input: Record<string, unknown>) {
  const { data, error } = await db.rpc("create_job_application", {
    p_company: input.company,
    p_job_title: input.jobTitle,
    p_application_date: input.applicationDate,
    p_source_kind: input.sourceKind,
    p_source_label: input.sourceLabel,
    p_source_url: input.sourceUrl ?? null,
    p_discovery_job_id: input.discoveryJobId ?? null,
    p_cv_version_id: input.cvVersionId ?? null,
    p_cv_version_number: input.cvVersionNumber ?? null,
    p_submitted_materials: input.submittedMaterials ?? {},
    p_status: input.status,
    p_notes: input.notes ?? "",
    p_job_description_snapshot: input.jobDescriptionSnapshot ?? "",
    p_requisition_reference: input.requisitionReference ?? null,
  });
  if (error) throw error;
  const applicationId = data as string;
  if (input.nextAction !== undefined || input.nextActionDate !== undefined) {
    await updateApplicationDetails(db, applicationId, {
      nextAction: input.nextAction ?? null,
      nextActionDate: input.nextActionDate ?? null,
    });
  }
  return applicationId;
}

export async function changeApplicationStatus(
  db: Database, applicationId: string, status: string, correctionReason?: string,
) {
  const { data, error } = await db.rpc("change_job_application_status", {
    p_application_id: applicationId,
    p_to_status: status,
    p_event_type: correctionReason ? "correction" : "transition",
    p_reason: correctionReason ?? null,
  });
  if (error) throw error;
  return data;
}


export async function updateApplicationDetails(
  db: Database, applicationId: string, input: Record<string, unknown>,
) {
  const { data, error } = await db.rpc("update_job_application_details", {
    p_application_id: applicationId,
    p_notes: input.notes ?? null,
    p_next_action: input.nextAction ?? null,
    p_next_action_date: input.nextActionDate ?? null,
    p_update_notes: input.notes !== undefined,
    p_update_next_action: input.nextAction !== undefined,
    p_update_next_action_date: input.nextActionDate !== undefined,
  });
  if (error) throw error;
  return data;
}
