import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { ApplicationRecord, ApplicationStatus } from "../types/application";
import { ApplicationDetailsSummary } from "./application-details-summary";
import { ApplicationNextAction } from "./application-next-action";
import { ApplicationHistory } from "./application-history";
import { ApplicationNotes } from "./application-notes";

type Props = {
  application: ApplicationRecord;
  onClose: () => void;
  onStatusChange: (status: ApplicationStatus) => void;
  onStatusCorrection: (status: ApplicationStatus, reason: string) => void;
  onNextActionChange: (action: string, date: string) => void;
  onNotesSave: (notes: string) => void;
};

export function ApplicationDetailsModal({ application, onClose, onStatusChange, onStatusCorrection, onNextActionChange, onNotesSave }: Props) {
  const terminal = application.status === "Rejected" || application.status === "Withdrawn";
  return (
    <Modal title={application.jobTitle} description={application.company} onClose={onClose}>
      <div className="space-y-5">
        <ApplicationDetailsSummary application={application} onStatusChange={onStatusChange} onStatusCorrection={onStatusCorrection} />
        {terminal && <div className="rounded-lg border border-border bg-muted/30 px-3 py-2.5 text-xs leading-5 text-muted-foreground">
          The application is in a terminal status. Its application-specific job-description snapshot has been cleared from the active application record. Database vacuum and backup retention are separate storage-level concerns.
        </div>}
        {application.jobDescription && <section className="space-y-2">
          <h3 className="text-sm font-semibold">Job description snapshot</h3>
          <div className="max-h-56 overflow-y-auto rounded-lg border border-border bg-card p-3">
            <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{application.jobDescription}</p>
          </div>
        </section>}
        <ApplicationNextAction key={application.id} application={application} onSave={onNextActionChange} />
        <ApplicationHistory application={application} />
        <ApplicationNotes key={application.id} application={application} onSave={onNotesSave} />
        <div className="flex justify-end border-t border-border pt-4">
          <Button variant="outline" onClick={onClose}>Close details</Button>
        </div>
      </div>
    </Modal>
  );
}
