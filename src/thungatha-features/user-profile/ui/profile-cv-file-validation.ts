const MAX_SIZE = 5 * 1024 * 1024;

export function getProfileCvFileError(file: File): string | null {
  if (!/\.pdf$/i.test(file.name)) return "Choose a PDF file.";
  if (!file.size) return "This file is empty.";
  if (file.size > MAX_SIZE) return "CV files must be 5 MB or smaller.";
  return null;
}
