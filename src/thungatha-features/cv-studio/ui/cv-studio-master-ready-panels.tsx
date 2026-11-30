"use client";

import type { ComponentProps, Dispatch, SetStateAction } from "react";
import { CvStudioJobPreview } from "./cv-studio-job-preview";
import { CvStudioJobDetailsPanel } from "./cv-studio-job-details-panel";
import type { JobContext, Suitability } from "./cv-studio-types";

type Props = {
  mobileTab: "details" | "preview";
  setMobileTab: Dispatch<SetStateAction<"details" | "preview">>;
  jobContext: JobContext;
  suitability: Suitability | null;
  workflowBusy: boolean;
  workflowError: string | null;
  reusableCv: ComponentProps<typeof CvStudioJobDetailsPanel>["reusableCv"];
  masterContent: ComponentProps<typeof CvStudioJobPreview>["masterContent"];
  tailoredPreview: ComponentProps<typeof CvStudioJobPreview>["tailoredPreview"];
  onClose: () => void;
  onUseVersion: (versionId: string) => void;
  onStartTailoring: () => void;
  onReturnToMaster: () => void;
};

export function CvStudioMasterReadyPanels(props: Props) {
  const {
    mobileTab,
    setMobileTab,
    jobContext,
    suitability,
    workflowBusy,
    workflowError,
    reusableCv,
    masterContent,
    tailoredPreview,
  } = props;

  return (
    <>
      <nav
        className="mb-3 grid grid-cols-2 gap-2 rounded-xl bg-panel-2 p-1 lg:hidden"
        aria-label="Job and CV panels"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "details"}
          onClick={() => setMobileTab("details")}
          className={
            mobileTab === "details"
              ? "min-h-11 rounded-lg bg-panel px-3 py-2 text-sm font-semibold text-fg shadow-sm"
              : "min-h-11 rounded-lg px-3 py-2 text-sm text-fg-muted"
          }
        >
          Job details
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "preview"}
          onClick={() => setMobileTab("preview")}
          className={
            mobileTab === "preview"
              ? "min-h-11 rounded-lg bg-panel px-3 py-2 text-sm font-semibold text-fg shadow-sm"
              : "min-h-11 rounded-lg px-3 py-2 text-sm text-fg-muted"
          }
        >
          CV preview
        </button>
      </nav>
      <div className="grid min-h-0 min-w-0 flex-1 items-stretch gap-6 lg:h-full lg:grid-cols-[minmax(300px,0.85fr)_minmax(0,1.15fr)]">
        <div
          className={
            mobileTab === "details"
              ? "min-h-0 min-w-0"
              : "hidden min-h-0 min-w-0 lg:block"
          }
        >
          <CvStudioJobDetailsPanel
            jobContext={jobContext}
            suitability={suitability}
            reusableCv={reusableCv}
            busy={workflowBusy}
            error={workflowError}
            onClose={props.onClose}
            onUseVersion={props.onUseVersion}
            onStartTailoring={props.onStartTailoring}
            onReturnToMaster={props.onReturnToMaster}
          />
        </div>
        <div
          className={
            mobileTab === "preview"
              ? "min-h-0 min-w-0"
              : "hidden min-h-0 min-w-0 lg:block"
          }
        >
          <CvStudioJobPreview
            masterContent={masterContent}
            reusableCv={reusableCv}
            tailoredPreview={tailoredPreview}
          />
        </div>
      </div>
    </>
  );
}
