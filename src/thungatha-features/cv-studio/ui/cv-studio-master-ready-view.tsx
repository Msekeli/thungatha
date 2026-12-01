"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { CvStudioTailoringWorkspace } from "./cv-studio-tailoring-workspace";
import { CvStudioMasterReadyPanels } from "./cv-studio-master-ready-panels";
import type { JobContext, Suitability, State } from "./cv-studio-types";
import type { useCvStudioJobWorkflow } from "./use-cv-studio-job-workflow";
import { CvStudioJobEntryView } from "./cv-studio-job-entry-view";

type MasterReadyState = Extract<State, { status: "master_cv_ready" }>;
type Props = {
  state: MasterReadyState;
  jobContext: JobContext | null;
  suitability: Suitability | null;
  workflowBusy: boolean;
  workflowError: string | null;
  workflow: ReturnType<typeof useCvStudioJobWorkflow>;
  selectedJobId: string | null;
  onRetryDiscoveryJob: () => void;
};

export function CvStudioMasterReadyView(props: Props) {
  const { state, jobContext, suitability, workflowBusy, workflowError,
    workflow, selectedJobId, onRetryDiscoveryJob } = props;
  const [mobileTab, setMobileTab] = useState<"details" | "preview">("details");
  const {
    jobForm, setJobForm, reusableCv, setReusableCv, externalJobOpen,
    setExternalJobOpen, tailoringStarted, setTailoringStarted, tailoredPreview,
    handleTailoredContentChange, reuseAcceptedCv, submitPastedJob,
    clearSelectedJob, closeExternalJob, resetExternalJob,
  } = workflow;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {tailoringStarted && jobContext && state.masterCv ? (
        <CvStudioTailoringWorkspace masterVersionId={state.masterCv.id}
          masterContent={state.masterCv.content} jobContext={jobContext}
          tailoredPreview={tailoredPreview} onContentChange={handleTailoredContentChange}
          onCancel={() => setTailoringStarted(false)} />
      ) : jobContext && state.masterCv ? (
        <CvStudioMasterReadyPanels mobileTab={mobileTab} setMobileTab={setMobileTab}
          jobContext={jobContext} suitability={suitability} workflowBusy={workflowBusy}
          workflowError={workflowError} reusableCv={reusableCv}
          masterContent={state.masterCv.content} tailoredPreview={tailoredPreview}
          onClose={clearSelectedJob} onUseVersion={(id) => void reuseAcceptedCv(id)}
          onStartTailoring={() => setTailoringStarted(true)}
          onReturnToMaster={() => setReusableCv(null)} />
      ) : selectedJobId ? (
        <section className="flex min-h-[280px] flex-1 flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-panel p-6 text-center text-fg"
          aria-live="polite">
          {!workflowError ? (
            <>
              <LoaderCircle className="size-7 animate-spin text-accent" aria-hidden="true" />
              <h2 className="text-lg font-semibold">Loading selected job</h2>
              <p className="max-w-md text-sm text-fg-muted">
                Retrieving the job description from Job Discovery and preparing your CV workspace.
              </p>
            </>
          ) : (
            <>
              <h2 className="text-lg font-semibold">Could not load this Discovery job</h2>
              <p className="max-w-md text-sm text-danger" role="alert">{workflowError}</p>
              <button type="button" onClick={onRetryDiscoveryJob}
                className="rounded-lg bg-btn px-4 py-2 text-sm font-semibold text-btn-fg hover:opacity-90">
                Try again
              </button>
            </>
          )}
        </section>
      ) : (
        <CvStudioJobEntryView masterContent={state.masterCv?.content ?? null}
          jobForm={jobForm} busy={workflowBusy} error={workflowError}
          externalJobOpen={externalJobOpen} onFormChange={setJobForm}
          onSubmit={submitPastedJob} onClose={closeExternalJob}
          onReset={resetExternalJob} onAddExternalJob={() => setExternalJobOpen(true)} />
      )}
    </div>
  );
}
