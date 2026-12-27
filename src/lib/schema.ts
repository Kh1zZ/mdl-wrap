import { z } from 'zod';

export const STATUSES = [
  'watching',
  'completed',
  'on_hold',
  'dropped',
  'plan_to_watch',
  'not_interested',
] as const;

export type WatchStatus = (typeof STATUSES)[number];

const nullableString = z.string().nullable().optional();
const nullableNumber = z.number().nullable().optional();

export const personSchema = z.object({
  name: z.string().min(1),
  slug: nullableString,
  url: nullableString,
  image: nullableString,
});

export const castMemberSchema = personSchema.extend({
  character: nullableString,
  role_group: nullableString,
});

export type Person = z.infer<typeof personSchema>;
export type CastMember = z.infer<typeof castMemberSchema>;

export const itemSchema = z.object({
  id: z.union([z.number(), z.string()]),
  slug: nullableString,
  url: nullableString,
  title: z.string().min(1),
  status: z.enum(STATUSES),
  country: nullableString,
  year: nullableNumber,
  type: nullableString,
  score: nullableNumber,
  episodes_seen: nullableNumber,
  episodes_total: nullableNumber,
  date_start: nullableString,
  date_finish: nullableString,
  date_added: nullableString,
  updated_at: nullableString,
  times_rewatched: nullableNumber,
  duration_min: nullableNumber,
  global_score: nullableNumber,
  ranked: nullableNumber,
  popularity: nullableNumber,
  content_rating: nullableString,
  poster: nullableString,
  genres: z.array(z.string()).optional().default([]),
  tags: z.array(z.string()).optional().default([]),
  networks: z.array(z.string()).optional().default([]),
  directors: z.array(personSchema).optional().default([]),
  screenwriters: z.array(personSchema).optional().default([]),
  cast: z.array(castMemberSchema).optional().default([]),
  aired_start: nullableString,
  aired_end: nullableString,
  watch_action_fetched: z.boolean().optional(),
  meta_fetched: z.boolean().optional(),
});

export type MdlItem = z.infer<typeof itemSchema>;

export const profileSchema = z.object({
  username: z.string().min(1),
  url: nullableString,
  dramalist_url: nullableString,
  is_own_list: z.boolean().optional(),
});

export const optionsSchema = z.object({
  exporter_version: z.string().optional(),
  speed_preset: z.enum(['safe', 'normal', 'fast']).optional(),
  fetched_dates: z.boolean().optional(),
  fetched_metadata: z.boolean().optional(),
  fetched_full_cast: z.boolean().optional(),
  included_planned_metadata: z.boolean().optional(),
  duration_seconds: z.number().optional(),
  cache_hits: z.number().optional(),
  error_count: z.number().optional(),
});

export const summarySchema = z.object({
  total_titles: z.number().optional(),
  by_status: z.record(z.string(), z.number()).optional(),
  rated_count: z.number().optional(),
  dated_count: z.number().optional(),
  with_metadata_count: z.number().optional(),
});

export const exportErrorSchema = z.object({
  id: z.union([z.number(), z.string()]).optional(),
  title: z.string().optional(),
  stage: z.string().optional(),
  error: z.string().optional(),
});

export const mdlExportSchema = z.object({
  schema_version: z.literal('1.0.0'),
  exported_at: z.string().optional().default(''),
  exporter: z.string().optional(),
  profile: profileSchema,
  options: optionsSchema.optional().default({}),
  summary: summarySchema.optional(),
  items: z.array(itemSchema),
  errors: z.array(exportErrorSchema).optional().default([]),
});

export type MdlExport = z.infer<typeof mdlExportSchema>;
export type ExportError = z.infer<typeof exportErrorSchema>;

export class SchemaValidationError extends Error {
  readonly issues: string[];

  constructor(issues: string[]) {
    super(
      issues.length
        ? `This file does not match the MDL Exporter schema (v1.0.0): ${issues.slice(0, 4).join('; ')}${issues.length > 4 ? ` (+${issues.length - 4} more)` : ''}`
        : 'This file does not match the MDL Exporter schema (v1.0.0).',
    );
    this.name = 'SchemaValidationError';
    this.issues = issues;
  }
}

export function parseMdlExport(raw: unknown): MdlExport {
  const result = mdlExportSchema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues.map((issue) => {
      const path = issue.path.length ? issue.path.join('.') : 'root';
      return `${path}: ${issue.message}`;
    });
    throw new SchemaValidationError(issues);
  }
  return result.data;
}

export function parseMdlExportJson(text: string): MdlExport {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new SchemaValidationError(['The file is not valid JSON.']);
  }
  return parseMdlExport(raw);
}
