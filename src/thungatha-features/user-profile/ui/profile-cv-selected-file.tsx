"use client";

import { FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ProfileCvSelectedFile({
  file,
  onRemove,
}: {
  file: File;
  onRemove: () => void;
}) {
  return (
    <div className="mt-2 flex items-center gap-3 rounded-lg border border-border p-3">
      <FileText className="size-5 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{file.name}</p>
        <p className="text-xs text-muted-foreground">
          {(file.size / 1024 / 1024).toFixed(2)} MB
        </p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Remove selected file"
        onClick={onRemove}
      >
        <X className="size-4" />
      </Button>
    </div>
  );
}
