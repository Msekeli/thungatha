import { Button } from "@/components/ui/button";
import { Pencil, X } from "lucide-react";
import type { UserProfileDto } from "../server/user-profile-schema";

type Entry = UserProfileDto["certifications"][number];
const labels: Record<string, string> = {
  "professional-certification": "Professional certification",
  "occupational-certificate": "Occupational / trade certificate",
  "professional-licence": "Professional registration",
  "drivers-licence": "South African driver's licence",
  other: "Other certificate",
};

export function ProfileCertificationList({
  items,
  onEdit,
  onRemove,
}: {
  items: Entry[];
  onEdit: (item: Entry) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <ul className="mt-4 divide-y divide-border">
      {items.map((item) => (
        <li key={item.id} className="flex items-start justify-between gap-3 py-3">
          <div className="min-w-0">
            <p className="break-words text-sm font-medium">
              {item.name || "South African driver's licence"}
            </p>
            <p className="text-xs text-muted-foreground">
              {labels[item.type || ""] || "Certificate"}
              {item.issuer ? ` · ${item.issuer}` : ""}
            </p>
            {item.licenceCategories?.length ? (
              <p className="text-xs text-muted-foreground">
                Codes: {item.licenceCategories.join(", ")}
              </p>
            ) : null}
            {item.issueDate || item.expiryDate ? (
              <p className="text-xs text-muted-foreground">
                {item.issueDate || "Issue date not specified"} – {item.expiryDate || "No expiry date"}
              </p>
            ) : null}
          </div>
          <div className="flex shrink-0">
            <Button type="button" size="icon" variant="ghost"
              aria-label={`Edit ${item.name}`} onClick={() => onEdit(item)}>
              <Pencil className="size-4" />
            </Button>
            <Button type="button" size="icon" variant="ghost"
              aria-label={`Remove ${item.name}`} onClick={() => onRemove(item.id)}>
              <X className="size-4" />
            </Button>
          </div>
        </li>
      ))}
      {!items.length && (
        <li className="py-2 text-sm text-muted-foreground">
          No entries added. This section is optional.
        </li>
      )}
    </ul>
  );
}
