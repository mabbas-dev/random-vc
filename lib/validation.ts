import { z } from "zod";

export const genderSchema = z.enum(["male", "female", "unspecified"]);
export const preferredGenderSchema = z.enum(["male", "female", "any"]);

export const reportReasonSchema = z.enum([
  "harassment",
  "nudity",
  "spam",
  "hate",
  "fake",
  "other",
]);

export const reportStatusSchema = z.enum(["pending", "reviewed", "resolved"]);

const MAX_DESCRIPTION = 1000;

export function sanitizeText(value: string, max = MAX_DESCRIPTION): string {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);
}

export const queueJoinSchema = z.object({
  gender: genderSchema,
  preferredGender: preferredGenderSchema,
});

export const sessionDeviceSchema = z.object({
  deviceId: z.string().uuid(),
  countryCode: z
    .string()
    .length(2)
    .regex(/^[A-Za-z]{2}$/)
    .optional(),
});

export const reportCreateSchema = z.object({
  reportedSessionId: z.string().min(8).max(64),
  reason: reportReasonSchema,
  description: z
    .string()
    .max(MAX_DESCRIPTION)
    .optional()
    .transform((v) => (v ? sanitizeText(v) : undefined)),
});

export const contactSchema = z.object({
  name: z.string().min(1).max(120).transform((v) => sanitizeText(v, 120)),
  email: z.string().email().max(200),
  message: z.string().min(10).max(2000).transform((v) => sanitizeText(v, 2000)),
});

export const adminLoginSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(8).max(200),
});

export const siteSettingsUpdateSchema = z.object({
  siteName: z.string().min(1).max(80).optional(),
  siteDescription: z.string().min(1).max(300).optional(),
  logoUrl: z.union([z.string().url().max(500), z.literal("")]).nullable().optional(),
  heroTitle: z.string().min(1).max(120).optional(),
  heroSubtitle: z.string().min(1).max(400).optional(),
  ctaText: z.string().min(1).max(60).optional(),
  aboutText: z.string().min(1).max(20000).optional(),
  footerText: z.string().min(1).max(400).optional(),
  contactEmail: z.string().email().max(200).optional(),
  socialTwitter: z.string().max(200).nullable().optional(),
  socialInstagram: z.string().max(200).nullable().optional(),
  socialDiscord: z.string().max(200).nullable().optional(),
  matchFallbackSeconds: z.number().int().min(3).max(120).optional(),
  maintenanceMode: z.boolean().optional(),
  seoTitle: z.string().max(80).nullable().optional(),
  seoDescription: z.string().max(300).nullable().optional(),
  seoOgImage: z.union([z.string().url().max(500), z.literal("")]).nullable().optional(),
  heroImageUrl: z.union([z.string().url().max(500), z.literal("")]).nullable().optional(),
});

export const sitePageUpdateSchema = z.object({
  slug: z.enum([
    "about",
    "terms",
    "privacy",
    "cookies",
    "safety",
    "community-guidelines",
    "advertise",
  ]),
  title: z.string().min(2).max(120),
  description: z.string().max(400).optional(),
  body: z.string().min(20).max(80_000),
});

export const faqUpsertSchema = z.object({
  id: z.string().optional(),
  question: z.string().min(4).max(240),
  answer: z.string().min(4).max(4000),
  order: z.number().int().min(0).max(1000).optional(),
  published: z.boolean().optional(),
});

export const moderationActionSchema = z.object({
  sessionId: z.string().min(8).max(64),
  reason: z.string().max(500).optional(),
});

export const iceCandidateSchema = z.object({
  candidate: z.unknown(),
});

export const sdpSchema = z.object({
  sdp: z.object({
    type: z.enum(["offer", "answer"]),
    sdp: z.string().min(1).max(100_000),
  }),
});
