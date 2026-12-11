import { z } from "zod";

/** What the model returns for a simulation turn. */
export const TurnResultSchema = z.object({
  turns: z.array(
    z.object({
      who: z.string(),
      text: z.string(),
      gloss: z.string(),
    }),
  ),
  met: z.array(z.string()),
  ended: z.boolean(),
  revealed: z.array(z.string()),
});

/** What the model returns for an assessment. */
export const AssessmentSchema = z.object({
  summary: z.string(),
  strengths: z.array(z.string()),
  scores: z.array(
    z.object({
      id: z.string(),
      score: z.number(),
      evidence: z.array(z.object({ line: z.number(), quote: z.string() })),
      comment: z.string(),
      tryInstead: z.string(),
    }),
  ),
  next: z.string(),
  complianceFlags: z.array(
    z.object({
      line: z.number(),
      quote: z.string(),
      issue: z.string(),
      severity: z.enum(["high", "medium", "low"]),
    }),
  ),
});

const MAX_TURNS = 120;
const MAX_TEXT = 1500;

export const TurnInSchema = z.object({
  who: z.string().max(40),
  text: z.string().max(MAX_TEXT),
  gloss: z.string().max(MAX_TEXT).optional(),
  phase: z.enum(["brief", "main"]),
});

/** Request body for /api/turn and /api/assess. */
export const SessionRequestSchema = z.object({
  scenarioId: z.string().max(60),
  dials: z.record(z.string(), z.string().max(40)).default({}),
  phase: z.enum(["brief", "main"]).default("main"),
  log: z.array(TurnInSchema).max(MAX_TURNS),
  feedbackLang: z.enum(["en", "zh"]).default("en"),
  taskId: z.string().max(60).optional(),
  state: z
    .object({
      signedLen: z.number().int().min(0).max(MAX_TURNS),
      revealed: z.array(z.string().max(40)).max(20),
      sig: z.string().max(200),
    })
    .optional(),
});

export type SessionRequest = z.infer<typeof SessionRequestSchema>;
