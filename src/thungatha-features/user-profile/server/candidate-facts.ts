import {
  profileCompletionSchema,
  type UserProfileDto,
} from "./user-profile-schema";
import { calculateKnownEmploymentMonths } from "./employment-periods";
import { buildCandidateEvidence } from "./candidate-evidence";
export type CandidateEvidence = {
  id: string;
  sourcePath: string;
  content: string;
};
export type CandidateFacts = {
  profileVersion: number;
  confirmedAt: string;
  targetRole: string | null;
  knownEmploymentMonths: number | null;
  employmentEvidenceRefs: string[];
  unknownEmploymentPeriodRefs: string[];
  evidence: CandidateEvidence[];
};
export function deriveCandidateFacts(
  profile: UserProfileDto,
  asOfDate = new Date().toISOString().slice(0, 10),
): CandidateFacts | null {
  if (
    !profile.confirmedAt ||
    !profileCompletionSchema.safeParse(profile).success
  )
    return null;
  const evidence = buildCandidateEvidence(profile);
  const employment = calculateKnownEmploymentMonths(
    profile.workExperience,
    asOfDate,
  );
  const employmentRefs = (index: number) => {
    const path = `profile:workExperience[${index}]`;
    return [`${path}.startDate`, `${path}.isCurrent`, `${path}.endDate`].filter(
      (ref) => evidence.some((item) => item.id === ref),
    );
  };
  return {
    profileVersion: profile.profileVersion,
    confirmedAt: profile.confirmedAt,
    targetRole: profile.nextRole,
    knownEmploymentMonths: employment.knownSourceIndexes.length
      ? employment.knownMonths
      : null,
    employmentEvidenceRefs:
      employment.knownSourceIndexes.flatMap(employmentRefs),
    unknownEmploymentPeriodRefs:
      employment.unknownSourceIndexes.flatMap(employmentRefs),
    evidence,
  };
}
