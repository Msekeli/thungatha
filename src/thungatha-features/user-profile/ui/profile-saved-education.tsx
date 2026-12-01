import type { UserProfileDto } from "../server/user-profile-schema";
import { displayProfileMonth } from "./profile-date-utils";
import { ProfileSavedSectionCard } from "./profile-saved-section-card";

export function ProfileSavedEducation({ items }: { items: UserProfileDto["education"] }) {
  return (
    <ProfileSavedSectionCard title="Education" count={items.length}>
      {items.map((item) => (
        <div key={item.id} className="py-3 first:pt-0">
          <p className="text-sm font-medium">{item.qualification}</p>
          <p className="text-sm text-muted-foreground">
            {item.educationLevel ? `${item.educationLevel} · ` : ""}{item.institution}
          </p>
          {item.fieldOfStudy && <p className="text-sm text-muted-foreground">Field of study: {item.fieldOfStudy}</p>}
          <p className="text-xs text-muted-foreground">
            {item.startDate ? displayProfileMonth(item.startDate) : "Start date not specified"} –{" "}
            {item.isCurrent
              ? `Currently studying${item.endDate ? ` · expected ${displayProfileMonth(item.endDate)}` : ""}`
              : item.endDate ? displayProfileMonth(item.endDate) : "End date not specified"}
          </p>
        </div>
      ))}
    </ProfileSavedSectionCard>
  );
}
