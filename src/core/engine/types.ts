export type DecisionType =
  | "TAKE_SAT"
  | "TAKE_IELTS"
  | "APPLY_UNI"
  | "ENROLL"
  | "DO_EXTRACURRICULAR"
  | "WORK_PART_TIME"
  | "ADVANCE_YEAR";

export type ApplicationStatus = "draft" | "submitted" | "accepted" | "rejected";

export interface Credentials {
  sat?: number;
  ielts?: number;
}

export interface ApplicationRecord {
  universityId: string;
  status: ApplicationStatus;
}

export interface EnrollmentRecord {
  universityId: string;
  majorId: string;
  startYearIndex: number;
}

export type ExtracurricularLevel =
  | "1a"
  | "1b"
  | "1c"
  | "1d"
  | "2a"
  | "2b"
  | "2c"
  | "2d"
  | "3a"
  | "3b"
  | "3c"
  | "3d"
  | "4a"
  | "4b"
  | "4c"
  | "4d";

export interface ExtracurricularRecord {
  activity: string;
  level: ExtracurricularLevel;
  score: number;
}

export interface BaseDecision {
  id: string;
  yearIndex: number;
  type: DecisionType;
}

export interface TakeSatDecision extends BaseDecision {
  type: "TAKE_SAT";
  score: number;
  fee: number;
  studyStress: number;
}

export interface TakeIeltsDecision extends BaseDecision {
  type: "TAKE_IELTS";
  score: number;
  fee: number;
  studyStress: number;
}

export interface ApplyUniDecision extends BaseDecision {
  type: "APPLY_UNI";
  universityId: string;
  fee: number;
}

export interface EnrollDecision extends BaseDecision {
  type: "ENROLL";
  universityId: string;
  majorId: string;
}

export interface DoExtracurricularDecision extends BaseDecision {
  type: "DO_EXTRACURRICULAR";
  activity: string;
  level: ExtracurricularLevel;
}

export interface WorkPartTimeDecision extends BaseDecision {
  type: "WORK_PART_TIME";
  monthlyIncome: number;
  months: number;
  stress: number;
}

export interface AdvanceYearDecision extends BaseDecision {
  type: "ADVANCE_YEAR";
}

export type Decision =
  | TakeSatDecision
  | TakeIeltsDecision
  | ApplyUniDecision
  | EnrollDecision
  | DoExtracurricularDecision
  | WorkPartTimeDecision
  | AdvanceYearDecision;

export type DecisionDraft =
  | Omit<TakeSatDecision, "id" | "yearIndex">
  | Omit<TakeIeltsDecision, "id" | "yearIndex">
  | Omit<ApplyUniDecision, "id" | "yearIndex">
  | Omit<EnrollDecision, "id" | "yearIndex">
  | Omit<DoExtracurricularDecision, "id" | "yearIndex">
  | Omit<WorkPartTimeDecision, "id" | "yearIndex">
  | Omit<AdvanceYearDecision, "id" | "yearIndex">;

export interface SimState {
  id: string;
  age: number;
  yearIndex: number;
  money: number;
  stress: number;
  extracurricularScore: number;
  extracurriculars: ExtracurricularRecord[];
  credentials: Credentials;
  applications: ApplicationRecord[];
  enrollments: EnrollmentRecord[];
  unlockedUniversityIds: string[];
  history: Decision[];
}

export interface SimMessage {
  type: "info" | "warning" | "error";
  title: string;
  body: string;
}

export interface SimDiff {
  moneyDelta: number;
  stressDelta: number;
  ageDelta: number;
  yearDelta: number;
  unlockedUniversityIdsAdded: string[];
  warnings: string[];
}

export interface SimError {
  code: string;
  message: string;
}

export interface SimResult {
  nextState: SimState;
  diff: SimDiff;
  messages: SimMessage[];
  ok: boolean;
  error?: SimError;
}
