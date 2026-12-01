"use client";

import { useState } from "react";
import { requestJobExtraction } from "./request-job-extraction";
import type { ExtractedJob } from "./record-application-form";

function sourceFromUrl(value: string) {
  try {
    const host = new URL(value).hostname.toLowerCase();
    if (host.includes("pnet")) return "PNet";
    if (host.includes("linkedin")) return "LinkedIn";
    if (host.includes("indeed")) return "Indeed";
    return "Other";
  } catch {
    return "Other";
  }
}

export function useJobAdvertExtraction(onExtract: (job: ExtractedJob) => void) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function extract() {
    const submittedUrl = url.trim();
    setLoading(true);
    setError("");
    try {
      onExtract(await requestJobExtraction(submittedUrl));
    } catch {
      onExtract({
        company: "",
        jobTitle: "",
        url: submittedUrl,
        source: sourceFromUrl(submittedUrl),
        jobDescription: "",
      });
      setError(
        "We couldn't read this advert automatically. The link is saved; add the company and job title to continue. Description is optional.",
      );
    } finally {
      setLoading(false);
    }
  }

  return { url, setUrl, error, loading, extract };
}
