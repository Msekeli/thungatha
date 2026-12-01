"use client";

import { useState } from "react";
import type { CvPdfContent } from "./cv-pdf-document";
import type { CvContent } from "./cv-studio-content-types";
import type { JobContext } from "./cv-studio-types";
import { CvDraftEditor } from "./cv-draft-editor";
import { CvStudioTailoringTabs } from "./cv-studio-tailoring-tabs";
import { CvStudioPreviewPanel } from "./cv-studio-preview-panel";

export function CvStudioTailoringWorkspace({
  masterVersionId,
  masterContent,
  jobContext,
  tailoredPreview,
  onContentChange,
  onCancel,
}: {
  masterVersionId: string;
  masterContent: CvContent;
  jobContext: JobContext;
  tailoredPreview: { content: CvPdfContent; accent: string } | null;
  onContentChange: (content: CvPdfContent, accent: string) => void;
  onCancel: () => void;
}) {
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col max-[700px]:flex-none">
      <CvStudioTailoringTabs mobileTab={mobileTab} setMobileTab={setMobileTab} />

      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 gap-3 overflow-visible lg:h-full lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-3 lg:overflow-hidden">
        <div
          id="cv-editor-panel-edit"
          role="tabpanel"
          aria-labelledby="cv-editor-tab-edit"
          className={
            mobileTab === "edit"
              ? "h-auto min-h-0 min-w-0 lg:h-full"
              : "hidden min-h-0 min-w-0 lg:block"
          }
        >
          <CvDraftEditor
            masterVersionId={masterVersionId}
            onContentChange={onContentChange}
            jobContext={jobContext}
            initialContent={masterContent}
            startImmediately
            onCancel={onCancel}
          />
        </div>

        <section
          id="cv-editor-panel-preview"
          role="tabpanel"
          aria-labelledby="cv-editor-tab-preview"
          className={
            mobileTab === "preview"
              ? "flex h-[calc(100dvh-150px)] min-h-[520px] min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-panel p-2 text-fg shadow-sm sm:p-3 lg:h-full lg:min-h-0"
              : "hidden min-h-0 min-w-0 lg:flex lg:flex-col lg:overflow-hidden lg:rounded-2xl lg:border lg:border-line lg:bg-panel lg:p-3 lg:text-fg lg:shadow-sm"
          }
        >
          <CvStudioPreviewPanel
            masterContent={masterContent}
            tailoredPreview={tailoredPreview}
          />
        </section>
      </div>
    </div>
  );
}
