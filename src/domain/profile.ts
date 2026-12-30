export interface Experience {
  id: string;
  role: string;
  organization: string;
  period: string;
  location?: string;
  bullets: string[];
  tags: string[];
}

export interface Education {
  institution: string;
  course: string;
  period: string;
  note?: string;
}

export interface Certification {
  name: string;
  issuer: string;
  issued: string;
  expires?: string;
  credentialId?: string;
  url?: string;
}

export interface LanguageSkill {
  language: string;
  level: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface ResumeDocumentLink {
  label: string;
  url: string;
  kind: 'sheet' | 'docx' | 'pdf' | 'folder';
}

export interface Profile {
  name: string;
  headline: string;
  location: string;
  summary: string;
  experiences: Experience[];
  education: Education[];
  certifications: Certification[];
  skills: SkillGroup[];
  languages: LanguageSkill[];
  documents: ResumeDocumentLink[];
}
