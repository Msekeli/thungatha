import type { UserProfileDto } from "../server/user-profile-schema";
import { ProfileSavedSectionCard } from "./profile-saved-section-card";

export function ProfileSavedWorkExperience({ items }: { items: UserProfileDto["workExperience"] }) {
  return (
    <ProfileSavedSectionCard title="Work experience" count={items.length}>
      {items.map((item) => (
        <div key={item.id} className="py-3 first:pt-0">
          <p className="text-sm font-medium">{item.jobTitle} · {item.employer}</p>
          <p className="text-sm text-muted-foreground">
            {item.startDate} – {item.isCurrent ? "Present" : item.endDate || "Not specified"}
            {item.location ? ` · ${item.location}` : ""}
          </p>
          {item.description && (
            <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{item.description}</p>
          )}
        </div>
      ))}
    </ProfileSavedSectionCard>
  );
}
