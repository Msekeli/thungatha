import type { UserProfileDto } from "../server/user-profile-schema";
import { ProfileSavedSectionCard } from "./profile-saved-section-card";

export function ProfileSavedProjects({ items }: { items: UserProfileDto["projects"] }) {
  return (
    <ProfileSavedSectionCard title="Projects" count={items.length}>
      {items.map((item) => (
        <div key={item.id} className="py-3 first:pt-0">
          <p className="text-sm font-medium">{item.name}</p>
          {item.role && <p className="text-sm text-muted-foreground">{item.role}</p>}
          {item.description && (
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">{item.description}</p>
          )}
          {item.url && (
            <a className="break-all text-sm text-primary underline" href={item.url} target="_blank" rel="noreferrer">
              {item.url}
            </a>
          )}
        </div>
      ))}
    </ProfileSavedSectionCard>
  );
}
