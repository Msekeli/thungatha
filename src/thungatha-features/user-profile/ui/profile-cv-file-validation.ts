export function getProfileCvFileError(file: File): string | null {
  if (!/\.pdf$/i.test(next.name)) {
        
        setError("Choose a PDF file.");
        return;
      }
      if (!next.size) {
        
        setError("This file is empty.");
        return;
      }
      if (next.size > MAX_SIZE) {
        
        setError("CV files must be 5 MB or smaller.");
        return;
      }
  return null;
}
