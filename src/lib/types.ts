export const TYPES = ['Internship', 'Research', 'Hackathon', 'Competition', 'Scholarship', 'Programme'] as const;
export type OppType = (typeof TYPES)[number];

export const FIELDS = [
  'AI & Machine Learning',
  'Data Science',
  'Web Development',
  'Cloud & DevOps',
  'Cybersecurity',
  'Robotics & Hardware',
  'Core Engineering',
  'Science Research',
  'Business & Startups',
] as const;
export type Field = (typeof FIELDS)[number];

/** 1 to 4 are the years of a bachelor's degree, 5 is a master's student. */
export type Year = 1 | 2 | 3 | 4 | 5;
export const YEARS: { value: Year; label: string }[] = [
  { value: 1, label: '1st year' },
  { value: 2, label: '2nd year' },
  { value: 3, label: '3rd year' },
  { value: 4, label: '4th / final year' },
  { value: 5, label: "Master's student" },
];

export interface Opportunity {
  id: string;
  title: string;
  organiser: string;
  type: OppType;
  /** An empty list means that every field of study fits. */
  fields: Field[];
  /** An empty list means that no particular skill is asked for. */
  skills: string[];
  summary: string;
  eligibility: string;
  /** Years that may apply. Missing means any year. */
  years?: Year[];
  /** Set when only a certain group may apply. The student decides if it fits them. */
  onlyFor?: string;
  reward?: string;
  location: string;
  remote: boolean;
  /** Last day to apply, as YYYY-MM-DD in India time. Missing means no single deadline. */
  deadline?: string;
  /** First day to apply, when it has not opened yet. */
  opens?: string;
  /** Explains the dates when there is no single deadline, or adds a warning about them. */
  dateNote?: string;
  url: string;
  /** Where the details were read: the organiser's own page, or a listing by someone else. A portal is a page that stays up all year. */
  source: 'official' | 'listing' | 'portal' | 'own';
  checkedOn?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
}

export interface Profile {
  name: string;
  college: string;
  branch: string;
  year: Year | null;
  skills: string[];
  fields: Field[];
  interests: string[];
  projects: Project[];
}

export const STAGES = ['Saved', 'Preparing', 'Applied', 'Interview', 'Result'] as const;
export type Stage = (typeof STAGES)[number];

export interface Task {
  id: string;
  text: string;
  done: boolean;
}

export interface Tracked {
  oppId: string;
  stage: Stage;
  notes: string;
  tasks: Task[];
  outcome?: 'accepted' | 'rejected';
  updatedAt: string;
}

export interface AppData {
  version: 2;
  profile: Profile;
  tracked: Tracked[];
  own: Opportunity[];
  learning: string[];
}
