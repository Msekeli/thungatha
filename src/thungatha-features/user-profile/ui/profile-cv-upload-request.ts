import type { UploadedCv } from "./profile-cv-staged-upload";

export async function uploadProfileCv(file: File): Promise<UploadedCv> {
  const form = new FormData();
  form.set("file", file);
  const response = await fetch("/api/profile/cv-upload", {
    method: "POST",
    body: form,
  });
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.error || "Upload failed. Please try again.");
  }
  return body.upload as UploadedCv;
}
