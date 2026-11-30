import type { UserProfileDto } from "../server/user-profile-schema";
import { ProfileSavedWorkExperience } from "./profile-saved-work-experience";
import { ProfileSavedEducation } from "./profile-saved-education";
import { ProfileSavedCertifications } from "./profile-saved-certifications";
import { ProfileSavedProjects } from "./profile-saved-projects";

export function ProfileSavedEntries({ profile }: { profile: UserProfileDto }) {
  return (
    <>
      <ProfileSavedWorkExperience items={profile.workExperience} />
      <ProfileSavedEducation items={profile.education} />
      <ProfileSavedCertifications items={profile.certifications} />
      <ProfileSavedProjects items={profile.projects} />
    </>
  );
}
