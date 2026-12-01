import type { Dispatch, SetStateAction } from "react";
import { undoCvSuggestion } from "../server/apply-cv-suggestion";
import type { CvSuggestion } from "../server/cv-studio-schema";
import type { CvDraftContent } from "./cv-draft-content";
import type { CvDraft } from "./cv-draft-types";

export function undoCvDraftSuggestion({
  lastApplied,
  setLastApplied,
  setContent,
  setDraft,
  setMessage,
  setError,
}: {
  lastApplied: CvSuggestion | null;
  setLastApplied: Dispatch<SetStateAction<CvSuggestion | null>>;
  setContent: Dispatch<SetStateAction<CvDraftContent>>;
  setDraft: Dispatch<SetStateAction<CvDraft | null>>;
  setMessage: (message: string | null) => void;
  setError: (message: string | null) => void;
}) {
   if (!lastApplied || lastApplied.decision !== "pending") return;
  try {
    setContent((current) => undoCvSuggestion(current, lastApplied));
    setDraft((current) =>
      current
        ? {
            ...current,
            suggestions: current.suggestions.map((item) =>
              item.id === lastApplied.id
                ? { ...item, decision: "rejected" }
                : item,
            ),
          }
        : current,
    );
    setMessage(
      "The last accepted change was undone. The original wording is restored in the draft and PDF preview.",
    );
    setLastApplied(null);
  } catch (cause) {
    setError(
      cause instanceof Error
        ? cause.message
        : "The last change could not be undone.",
    );
  }

}
