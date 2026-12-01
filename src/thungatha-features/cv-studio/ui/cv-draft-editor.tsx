"use client";

import type { CvPdfContent } from "./cv-pdf-document";
import type { CvDraftJobContext } from "./cv-draft-content";
import { CvDraftAcceptedView } from "./cv-draft-accepted-view";
import { CvDraftEditorShell } from "./cv-draft-editor-shell";
import { useCvDraftEditorState } from "./cv-draft-editor-state";

type CvDraftEditorProps = {
  masterVersionId: string;
  jobContext: CvDraftJobContext;
  initialContent: unknown;
  startImmediately?: boolean;
  onContentChange?: (content: CvPdfContent, accent: string) => void;
  onCancel: () => void;
};

export function CvDraftEditor(props: CvDraftEditorProps) {
  const state = useCvDraftEditorState({
    ...props,
    startImmediately: props.startImmediately ?? false,
  });

  if (state.draft?.status === "accepted") {
    return (
      <CvDraftAcceptedView onReturn={props.onCancel} />
    );
  }

  return <CvDraftEditorShell state={state} />;
}
