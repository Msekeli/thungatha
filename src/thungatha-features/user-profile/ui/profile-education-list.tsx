import { Button } from "@/components/ui/button";
import { Pencil, X } from "lucide-react";
import type { UserProfileDto } from "../server/user-profile-schema";

type Education = UserProfileDto["education"][number];

export function ProfileEducationList({
  items,
  onEdit,
  onRemove,
}: {
  items: Education[];
  onEdit: (item: Education) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <ul className="mt-4 divide-y divide-border">
      {items.map((item) => (
        <li key={item.id} className="flex items-start justify-between gap-3 py-3 first:pt-0">
          <div className="min-w-0">
            <p className="text-sm font-medium">{item.qualification}</p>
            <p className="text-sm text-muted-foreground">
              {item.educationLevel || "Education level not selected"} · {item.institution}
            </p>
            {item.fieldOfStudy && (
              <p className="text-sm text-muted-foreground">{item.fieldOfStudy}</p>
            )}
            <p className="text-xs text-muted-foreground">
              {item.startDate || "Start date not specified"} –{" "}
              {item.isCurrent
                ? `Currently studying${item.endDate ? ` · expected ${item.endDate}` : ""}`
                : item.endDate || "End date not specified"}
            </p>
          </div>
          <div className="flex shrink-0">
            <Button type="button" size="icon" variant="ghost"
              aria-label={`Edit ${item.qualification}`} onClick={() => onEdit(item)}>
              <Pencil className="size-4" />
            </Button>
            <Button type="button" size="icon" variant="ghost"
              aria-label={`Remove ${item.qualification}`} onClick={() => onRemove(item.id)}>
              <X className="size-4" />
            </Button>
          </div>
        </li>
      ))}
      {!items.length && (
        <li className="py-2 text-sm text-muted-foreground">No education added yet.</li>
      )}
    </ul>
  );
}
