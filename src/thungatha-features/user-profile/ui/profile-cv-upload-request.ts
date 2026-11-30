import type { UploadedCv } from "./profile-cv-staged-upload";

export async function uploadProfileCv(file: File): Promise<UploadedCv> {
   if (!file || busy) return;
  setBusy(true);
  setError("");
  try {
    const form = new FormData();
    form.set("file", file);
    const response = await fetch("/api/profile/cv-upload", {
      method: "POST",
      body: form,
    });
    const body = await response.json();
    if (!response.ok)
      throw new Error(body.error || "Upload failed. Please try again.");
    setUploaded(body.upload as UploadedCv);
    setFile(null);
  } catch (cause) {
    setError(
      cause instanceof Error
        ? cause.message
        : "Upload failed. Please try again.",
    );
  } finally {
    setBusy(false);
  }
  }
}
