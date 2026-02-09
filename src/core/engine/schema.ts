import { z } from "zod";

export const requirementRuleSchema = z
  .object({
    minSAT: z.number().int().min(0).max(1600).optional(),
    minIELTS: z.number().min(0).max(9).optional(),
  })
  .strict();

export const universitySchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    region: z.string().min(1),
    tuitionPerYear: z.number().int().nonnegative(),
    livingCostPerYear: z.number().int().nonnegative(),
    applicationFeeDefault: z.number().int().nonnegative(),
    requirements: requirementRuleSchema,
  })
  .strict();

export const majorSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    durationYears: z.number().int().min(1).max(8),
    difficulty: z.number().int().min(1).max(5),
    baseStressPerYear: z.number().int().min(0).max(100),
  })
  .strict();

const universitiesCatalogSchema = z.array(universitySchema).min(1);
const majorsCatalogSchema = z.array(majorSchema).min(1);

export type RequirementRule = z.infer<typeof requirementRuleSchema>;
export type University = z.infer<typeof universitySchema>;
export type Major = z.infer<typeof majorSchema>;

export type CatalogParseResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

function zodErrorToMessage(fileLabel: string, error: z.ZodError): string {
  const issue = error.issues[0];
  const location = issue?.path?.length ? issue.path.join(".") : "root";
  const message = issue?.message ?? "Unknown validation error";
  return `[CatalogValidation:${fileLabel}] ${location}: ${message}`;
}

export function safeParseUniversitiesCatalog(input: unknown): CatalogParseResult<University[]> {
  const result = universitiesCatalogSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      error: zodErrorToMessage("universities.json", result.error),
    };
  }

  return { success: true, data: result.data };
}

export function safeParseMajorsCatalog(input: unknown): CatalogParseResult<Major[]> {
  const result = majorsCatalogSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      error: zodErrorToMessage("majors.json", result.error),
    };
  }

  return { success: true, data: result.data };
}

export function parseUniversitiesCatalog(input: unknown): University[] {
  const result = safeParseUniversitiesCatalog(input);

  if (!result.success) {
    throw new Error(result.error);
  }

  return result.data;
}

export function parseMajorsCatalog(input: unknown): Major[] {
  const result = safeParseMajorsCatalog(input);

  if (!result.success) {
    throw new Error(result.error);
  }

  return result.data;
}