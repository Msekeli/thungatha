"use client";

import type { UserProfileDto } from "../server/user-profile-schema";
import { ProfileCoreSections } from "./profile-core-sections";
import { ProfilePreferenceSections } from "./profile-preference-sections";

export function ProfileEditorFields({
  profile, onChange, onSave, saving,
}: {
  profile: UserProfileDto;
  onChange: (updated: UserProfileDto) => void;
  onSave: (updated?: UserProfileDto) => void;
  saving: boolean;
}) {
  return (
    <div className="th-profile-editor-fields space-y-3">
      <ProfileCoreSections profile={profile} onChange={onChange} onSave={onSave} saving={saving} />
      <ProfilePreferenceSections profile={profile} onChange={onChange} onSave={onSave} saving={saving} />
    </div>
  );
}
