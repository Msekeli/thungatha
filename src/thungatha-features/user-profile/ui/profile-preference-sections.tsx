"use client";

import type { UserProfileDto } from "../server/user-profile-schema";
import { ProfileNextRoleForm } from "./profile-next-role-form";
import { ProfileExtraSectionsEditor } from "./profile-extra-sections-editor";
import { ProfileLanguageAttributesEditor } from "./profile-language-attributes-editor";
import { ProfileAccordion } from "./profile-accordion";

type Props = {
  profile: UserProfileDto;
  onChange: (updated: UserProfileDto) => void;
  onSave: (updated?: UserProfileDto) => void;
  saving: boolean;
};

export function ProfilePreferenceSections({ profile, onChange, onSave, saving }: Props) {
  return (
    <>
      <ProfileExtraSectionsEditor
        certifications={profile.certifications} projects={profile.projects}
        onCertsChange={(certifications) => onChange({ ...profile, certifications })}
        onCertsSave={(certifications) => onSave({ ...profile, certifications })}
        onProjectsChange={(projects) => onChange({ ...profile, projects })}
        onSave={onSave} saving={saving} />
      <ProfileAccordion title="Preferred next role" onSave={onSave} saving={saving}
        description="The type of role you want to pursue next"
        status={profile.nextRole?.trim() ? "Added" : "Optional"}>
        <ProfileNextRoleForm value={profile.nextRole}
          onChange={(nextRole) => onChange({ ...profile, nextRole })} />
      </ProfileAccordion>
      <ProfileAccordion title="Interests and hobbies"
        description="Optional — what you enjoy doing outside work"
        onSave={onSave} saving={saving}
        status={profile.personalAttributes.length ? "Added" : "Optional"}>
        <ProfileLanguageAttributesEditor attributes={profile.personalAttributes}
          onAttributesChange={(personalAttributes) => onChange({ ...profile, personalAttributes })} />
      </ProfileAccordion>
    </>
  );
}
