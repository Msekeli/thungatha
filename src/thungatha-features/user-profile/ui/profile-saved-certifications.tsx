import type { UserProfileDto } from "../server/user-profile-schema";
import { displayProfileMonth } from "./profile-date-utils";
import { ProfileSavedSectionCard } from "./profile-saved-section-card";

const certificationType: Record<string, string> = {
  "professional-certification": "Professional certification",
  "occupational-certificate": "Occupational or trade certificate",
  "professional-licence": "Professional licence",
  "drivers-licence": "Driver's licence",
  other: "Other",
};

export function ProfileSavedCertifications({ items }: { items: UserProfileDto["certifications"] }) {
  return (
    <ProfileSavedSectionCard title="Certifications and licences" count={items.length}>
      {items.map((item) => (
        <div key={item.id} className="py-3 first:pt-0">
          <p className="text-sm font-medium">{item.name}</p>
          <p className="text-xs text-muted-foreground">
            {certificationType[item.type || ""] || "Certification or licence"}
            {item.issuer ? ` · ${item.issuer}` : ""}
            {item.issuingCountry ? ` · Issued in ${item.issuingCountry}` : ""}
          </p>
          {item.licenceCategories?.length ? (
            <p className="text-sm text-muted-foreground">
              Categories: {item.licenceCategories.map((code) => `Code ${code}`).join(", ")}
            </p>
          ) : null}
          {(item.issueDate || item.expiryDate) && (
            <p className="text-xs text-muted-foreground">
              {item.issueDate ? displayProfileMonth(item.issueDate) : "Issue date not specified"}
              {item.issueDate && item.expiryDate ? " – " : ""}
              {item.expiryDate ? displayProfileMonth(item.expiryDate) : ""}
            </p>
          )}
        </div>
      ))}
    </ProfileSavedSectionCard>
  );
}
