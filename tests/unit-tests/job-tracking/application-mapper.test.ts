import { describe, expect, it } from "vitest";
import { mapApplications } from "@/thungatha-features/job-tracking/server/application-mapper";

describe("persisted application mapper", () => {
  it("normalizes HTML snapshots from applications created before the fix", () => {
    const [record] = mapApplications([{
      id: "app-html", company: "Ozow", job_title: "Associate",
      application_date: "2026-11-30", source_label: "Discovery",
      source_url: null, status: "Submitted", notes: "",
      job_description_snapshot: "<h2>Role</h2><p>Ozow&amp;#x27;s team builds <strong>integrations</strong>.</p><ul><li>Support merchants</li></ul>",
      next_action: null, next_action_date: null,
    }], []);
    expect(record.jobDescription).toBe("Role\\nOzow's team builds integrations.\\n• Support merchants");
  });

  it("maps database status history without losing correction reasons", () => {
    const [record] = mapApplications([{
      id: "app-1", company: "Acme", job_title: "Engineer",
      application_date: "2026-11-30", source_label: "External",
      source_url: null, status: "Interview", notes: "",
      job_description_snapshot: "", next_action: null, next_action_date: null,
    }], [{
      id: "event-1", application_id: "app-1", from_status: "Rejected",
      to_status: "Interview", changed_at: "2026-11-30T10:00:00Z",
      event_type: "correction", reason: "Wrong outcome",
    }]);
    expect(record.statusHistory[0]).toMatchObject({
      eventType: "correction", reason: "Wrong outcome", fromStatus: "Rejected",
    });
  });
});
