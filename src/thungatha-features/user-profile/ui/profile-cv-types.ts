export type ExtractedCvFields = {
  fullName: string | null;
  email: string | null;
  phone: string | null;
  linkedinUrl: string | null;
  portfolioUrl: string | null;
  summary: string | null;
  skills: string[];
  workExperience: Array<{
    id: string;
    jobTitle: string;
    employer: string;
    startDate: string;
    endDate?: string | null;
    isCurrent: boolean;
    description?: string | null;
    achievements: string[];
  }>;
  education: Array<{
    id: string;
    qualification: string;
    institution: string;
    fieldOfStudy?: string | null;
    startDate?: string | null;
    endDate?: string | null;
  }>;
};
