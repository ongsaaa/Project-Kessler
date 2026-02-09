import { University } from "../schema";
import { Credentials } from "../types";

export function meetsUniversityRequirements(university: University, credentials: Credentials): boolean {
  const { minSAT, minIELTS } = university.requirements;

  const satMet = minSAT === undefined || (credentials.sat ?? -1) >= minSAT;
  const ieltsMet = minIELTS === undefined || (credentials.ielts ?? -1) >= minIELTS;

  return satMet && ieltsMet;
}

export function computeUnlockedUniversityIds(
  universities: University[],
  credentials: Credentials,
): string[] {
  return universities
    .filter((university) => meetsUniversityRequirements(university, credentials))
    .map((university) => university.id)
    .sort();
}

export function getNewlyUnlockedUniversityIds(
  previousUnlocked: string[],
  nextUnlocked: string[],
): string[] {
  const previousSet = new Set(previousUnlocked);
  return nextUnlocked.filter((id) => !previousSet.has(id));
}

export function getUniversityLockReasons(
  university: University,
  credentials: Credentials,
): string[] {
  const reasons: string[] = [];

  if (university.requirements.minSAT !== undefined) {
    const sat = credentials.sat;
    if (sat === undefined) {
      reasons.push(`Need SAT >= ${university.requirements.minSAT}`);
    } else if (sat < university.requirements.minSAT) {
      reasons.push(`SAT ${sat} < ${university.requirements.minSAT}`);
    }
  }

  if (university.requirements.minIELTS !== undefined) {
    const ielts = credentials.ielts;
    if (ielts === undefined) {
      reasons.push(`Need IELTS >= ${university.requirements.minIELTS}`);
    } else if (ielts < university.requirements.minIELTS) {
      reasons.push(`IELTS ${ielts} < ${university.requirements.minIELTS}`);
    }
  }

  return reasons;
}