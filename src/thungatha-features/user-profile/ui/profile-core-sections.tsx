"use client";

import type { UserProfileDto } from "../server/user-profile-schema";
import { ProfilePersonalDetailsForm } from "./profile-personal-details-form";
import { ProfileSummaryForm } from "./profile-summary-form";
import { ProfileExperienceEditor } from "./profile-experience-editor";
import { ProfileEducationEditor } from "./profile-education-editor";
import { ProfileSkillsEditor } from "./profile-skills-editor";
import { ProfileAccordion } from "./profile-accordion";
import { isEducationComplete, isPersonalDetailsComplete } from "./profile-completion-status";

type Props = {
  profile: UserProfileDto;
  onChange: (updated: UserProfileDto) => void;
  onSave: (updated?: UserProfileDto) => void;
  saving: boolean;
};

export function ProfileCoreSections({ profile, onChange, onSave, saving }: Props) {
  const details = profile.personalDetails;
  return (
    <>
      <ProfileAccordion title="Personal details" description="Contact and location information"
        status={isPersonalDetailsComplete(details) ? "Complete" : "Required"} onSave={onSave} saving={saving}>
        <ProfilePersonalDetailsForm details={details}
          onChange={(personalDetails) => onChange({ ...profile, personalDetails })}
          languages={profile.languages}
          onLanguagesChange={(languages) => onChange({ ...profile, languages })} />
      </ProfileAccordion>
      <ProfileAccordion title="Professional summary" description="Introduce your experience and strengths"
        status={profile.summary?.trim() ? "Complete" : "Required"} onSave={onSave} saving={saving}>
        <ProfileSummaryForm summary={profile.summary}
          onChange={(summary) => onChange({ ...profile, summary })} />
      </ProfileAccordion>
      <ProfileAccordion title="Work experience" description="Your roles and responsibilities"
        status={profile.workExperience.length ? "Added" : "Optional"} onSave={onSave} saving={saving}>
        <ProfileExperienceEditor items={profile.workExperience}
          onChange={(workExperience) => onChange({ ...profile, workExperience })} />
      </ProfileAccordion>
      <ProfileAccordion title="Education" description="Add your school, qualification or tertiary education"
        status={isEducationComplete(profile.education) ? "Added" : "Required"} onSave={onSave} saving={saving}>
        <ProfileEducationEditor items={profile.education}
          onChange={(education) => onChange({ ...profile, education })} />
      </ProfileAccordion>
      <ProfileAccordion title="Skills" description="Skills employers can search for"
        status={profile.skills.length ? "Added" : "Optional"} onSave={onSave} saving={saving}>
        <ProfileSkillsEditor skills={profile.skills}
          onChange={(skills) => onChange({ ...profile, skills })} />
      </ProfileAccordion>
    </>
  );
}
