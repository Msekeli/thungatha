"use client";

import { useEffect } from "react";
import type { CvPdfContent } from "./cv-pdf-document";
import type { CvDraftContent } from "./cv-draft-content";
import { CV_DRAFT_ACCENT_HEX } from "./cv-draft-types";
import type { CvDraft } from "./cv-draft-types";

export function useCvDraftContentSync(
  draft: CvDraft | null,
  content: CvDraftContent,
  onContentChange?: (content: CvPdfContent, accent: string) => void,
) {
  useEffect(() => {
      if (!draft?.id) return;
      let active = true;
      void Promise.resolve().then(() => {
        if (active) {
          onContentChange?.(
            content as unknown as CvPdfContent,
            CV_DRAFT_ACCENT_HEX[draft.accent_colour],
          );
        }
      });
      return () => {
        active = false;
      };
    }, [content, draft?.id, draft?.accent_colour, onContentChange]);
}
