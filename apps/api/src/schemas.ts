import { z } from "zod";

/** Reusable: an optional URL that may also be cleared to null/empty. */
const optionalUrl = z
  .string()
  .url()
  .or(z.literal(""))
  .nullish()
  .transform((v) => (v ? v : null));

const optionalText = z
  .string()
  .nullish()
  .transform((v) => (v ?? null));

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const newsCreate = z.object({
  title: z.string().min(3).max(200),
  excerpt: z.string().min(3).max(500),
  body: z.string().default(""),
  category: z.string().min(1).max(60).default("General"),
  coverImage: optionalUrl,
  isPublished: z.boolean().default(true),
  publishedAt: z.coerce.date().optional(),
});
export const newsUpdate = newsCreate.partial();

export const eventCreate = z.object({
  title: z.string().min(3).max(200),
  description: z.string().default(""),
  category: z.string().min(1).max(60).default("Event"),
  location: z.string().max(160).default(""),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date().nullish(),
  coverImage: optionalUrl,
  isPublished: z.boolean().default(true),
});
export const eventUpdate = eventCreate.partial();

export const departmentCreate = z.object({
  name: z.string().min(2).max(160),
  description: z.string().default(""),
  icon: z.string().min(1).max(40).default("Cpu"),
  hodName: optionalText,
  order: z.number().int().default(0),
});
export const departmentUpdate = departmentCreate.partial();

export const courseCreate = z.object({
  title: z.string().min(2).max(160),
  level: z.string().min(1).max(40).default("B.Tech"),
  durationLabel: z.string().min(1).max(40).default("4 years"),
  description: z.string().default(""),
  seats: z.number().int().min(0).default(0),
  icon: z.string().min(1).max(40).default("Cpu"),
  isPublished: z.boolean().default(true),
  order: z.number().int().default(0),
  departmentId: z.string().nullish(),
});
export const courseUpdate = courseCreate.partial();

export const facultyCreate = z.object({
  name: z.string().min(2).max(160),
  designation: z.string().min(1).max(120).default("Assistant Professor"),
  email: z.string().email().or(z.literal("")).nullish().transform((v) => (v ? v : null)),
  photoUrl: optionalUrl,
  bio: z.string().default(""),
  order: z.number().int().default(0),
  departmentId: z.string().nullish(),
});
export const facultyUpdate = facultyCreate.partial();

export const statCreate = z.object({
  label: z.string().min(1).max(80),
  value: z.number(),
  prefix: z.string().max(8).default(""),
  suffix: z.string().max(12).default(""),
  decimals: z.number().int().min(0).max(4).default(0),
  group: z.enum(["HOME", "PLACEMENT"]).default("HOME"),
  order: z.number().int().default(0),
});
export const statUpdate = statCreate.partial();

export const recruiterCreate = z.object({
  name: z.string().min(1).max(120),
  logoUrl: optionalUrl,
  order: z.number().int().default(0),
});
export const recruiterUpdate = recruiterCreate.partial();

export const testimonialCreate = z.object({
  quote: z.string().min(3).max(800),
  name: z.string().min(2).max(120),
  role: z.string().min(2).max(160),
  avatarUrl: optionalUrl,
  isPublished: z.boolean().default(true),
  order: z.number().int().default(0),
});
export const testimonialUpdate = testimonialCreate.partial();

export const galleryCreate = z.object({
  src: z.string().url(),
  alt: z.string().min(2).max(200),
  span: z.enum(["tall", "wide"]).nullish(),
  order: z.number().int().default(0),
});
export const galleryUpdate = galleryCreate.partial();

export const bannerCreate = z.object({
  title: z.string().min(2).max(200),
  subtitle: optionalText,
  imageUrl: z.string().url(),
  ctaLabel: optionalText,
  ctaHref: optionalText,
  isActive: z.boolean().default(true),
  order: z.number().int().default(0),
});
export const bannerUpdate = bannerCreate.partial();

export const settingUpdate = z.object({
  value: z.any(),
});
