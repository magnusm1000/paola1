interface User {
  id: number;
  sso_id: string;
  nickname: string;
  is_tutor: number;
}

interface Preferences {
  user_id: number;
  gate_connected: number;
  data_sharing: number;
  gamification: number;
  dark_mode: number;
  language: number;
  auto_bookmark: number;
}

interface Course {
  id: number;
  owner_id: number;
  title: string;
  description: string;
}

type CourseRole = "student" | "tutor" | "prof" | "forsch";

interface CourseMembership {
  id: number;
  user_id: number;
  course_id: number;
  role: CourseRole;
  created_at: string;
}

interface CourseActivationCode {
  id: number;
  course_id: number;
  code: string;
  role: CourseRole;
  is_active: number;
  max_uses: number | null;
  uses_count: number;
  expires_at: string | null;
  created_at: string;
}

// Studien laufen analog zu Kursen
type StudyRole = "participant" | "researcher";

interface Study {
  id: number;
  owner_id: number;
  title: string;
  description: string;
}

interface StudyMembership {
  id: number;
  user_id: number;
  study_id: number;
  role: StudyRole;
  joined_at: string;
}

interface StudyActivationCode {
  id: number;
  study_id: number;
  code: string;
  role: StudyRole;
  is_active: number;
  max_uses: number | null;
  uses_count: number;
  expires_at: string | null;
  created_at: string;
}

interface Exercise_Sheet {
  id: number;
  title: string;
  course_id: number;
  valid_from: string | null;
  valid_until: string | null;
  pdf_path: string | null;
}

// für das zeittracking usw
interface Exercise {
  id: number;
  sheet_id: number;
  title: string;
  description: string;
  solution: string;
  position: number;
}

interface ExerciseHint {
  id: number;
  exercise_id: number;
  text: string;
  order: number;
}

// für die eingabe von tasks für ein blatt zusammen mit einer pdf z.B.
interface Task {
  id: number;
  user_id: number;
  sheet_id: number | null;
  title: string;
  text: string;
  completed: number;
  is_deleted: number;
  is_public: number;
  created_at: string;
  deleted_at: string | null;
}

type Mood = {
  name: string;
  color: string;
  meaning: string;
};

/*     { name: "perfect", color: "teal", meaning: "Sehr gut / Alles klar" } |
    { name: "good", color: "green", meaning: "Gut" } |
    { name: "satisfactory", color: "yellow", meaning: "Befriedigend / Einige Herausforderungen"}  |
    { name: "sufficient", color: "amber", meaning: "Ausreichend / Großteil geschafft" } |
    { name: "failed", color: "red", meaning: "Durchgefallen / Das meißte nicht geschafft" } */

interface Exercise_Log {
  student_id: number;
  exercise_id: number;
  correct: boolean;
  answers: { mood: Mood };
  rating?: string;
  notes: string;
}

interface Study_Log {
  start_time: Date;
  id: number;
  student_id: number;
  exercise_id: number;
  sheet_id: number;
  start: Date; // SQL datetime
  end: Date; // SQL datetime
  duration: number; // seconds from start to end
}

interface Survey {
  id: number;
  survey_name: string;
  description: string;
  code: number;
  active: number;
}

interface Survey_question {
  id: number;
  survey_id: number;
  survey_description: string;
  question_json: string;
  active: number;
}

interface Survey_results {
  id: number;
  survey_name: string;
  user_id: number;
  result_json: string;
  submitted_at: number;
}

export type {
  User,
  Preferences,
  Course,
  CourseRole,
  CourseMembership,
  CourseActivationCode,
  StudyRole,
  Study,
  StudyMembership,
  StudyActivationCode,
  Exercise_Sheet,
  Exercise,
  ExerciseHint,
  Task,
  Exercise_Log,
  Study_Log,
  Survey,
  Survey_question,
  Survey_results,
  Mood,
};
