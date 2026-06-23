import { z } from "zod";

/** Reusable: an optional URL that may also be cleared to null/empty. */
const httpUrl = z
  .string()
  .url()
  .refine((v) => ["http:", "https:"].includes(new URL(v).protocol), {
    message: "URL must start with http:// or https://",
  });

const optionalUrl = httpUrl
  .or(z.literal(""))
  .nullish()
  .transform((v) => (v ? v : null));

const optionalLink = z
  .string()
  .trim()
  .refine(
    (v) => {
      if (!v) return true;
      if (v.startsWith("/")) return !v.startsWith("//");
      try {
        return ["http:", "https:", "mailto:", "tel:"].includes(new URL(v).protocol);
      } catch {
        return false;
      }
    },
    { message: "Link must be a relative path, http(s), mailto, or tel URL" }
  )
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

/** Roles an admin may assign through the user-management screen. */
const roleEnum = z.enum([
  "STUDENT",
  "FACULTY",
  "HOD",
  "PLACEMENT_OFFICER",
  "ADMIN",
]);

export const userCreate = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  role: roleEnum.default("STUDENT"),
  isActive: z.boolean().default(true),
});

export const userUpdate = z.object({
  name: z.string().min(2).max(120).optional(),
  email: z.string().email().optional(),
  role: roleEnum.optional(),
  isActive: z.boolean().optional(),
  /** Optional inline password change; omit to leave unchanged. */
  password: z.string().min(8).max(100).optional(),
});

export const passwordReset = z.object({
  password: z.string().min(8).max(100),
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

export const noticeCreate = z.object({
  title: z.string().min(3).max(200),
  body: z.string().default(""),
  category: z.string().min(1).max(60).default("General"),
  audience: z.enum(["ALL", "STUDENT", "FACULTY"]).default("ALL"),
  pinned: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  publishedAt: z.coerce.date().optional(),
});
export const noticeUpdate = noticeCreate.partial();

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
  src: httpUrl,
  alt: z.string().min(2).max(200),
  span: z.enum(["tall", "wide"]).nullish(),
  order: z.number().int().default(0),
});
export const galleryUpdate = galleryCreate.partial();

export const bannerCreate = z.object({
  title: z.string().min(2).max(200),
  subtitle: optionalText,
  imageUrl: httpUrl,
  ctaLabel: optionalText,
  ctaHref: optionalLink,
  isActive: z.boolean().default(true),
  order: z.number().int().default(0),
});
export const bannerUpdate = bannerCreate.partial();

export const alumniCreate = z.object({
  name: z.string().min(2).max(160),
  batchYear: z.coerce.number().int().min(1950).max(2100),
  program: z.string().max(120).default(""),
  company: z.string().max(160).default(""),
  role: z.string().max(160).default(""),
  location: z.string().max(120).default(""),
  photoUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  quote: z.string().max(600).default(""),
  featured: z.boolean().default(false),
  order: z.number().int().default(0),
});
export const alumniUpdate = alumniCreate.partial();

export const libraryResourceCreate = z.object({
  title: z.string().min(1).max(240),
  author: z.string().max(160).default(""),
  type: z.enum(["BOOK", "EBOOK", "JOURNAL", "PAPER", "NOTES"]).default("EBOOK"),
  subject: z.string().min(1).max(80).default("General"),
  year: z.coerce.number().int().min(1900).max(2100).nullish(),
  url: optionalUrl,
  available: z.boolean().default(true),
  order: z.number().int().default(0),
});
export const libraryResourceUpdate = libraryResourceCreate.partial();

export const placementDriveCreate = z.object({
  company: z.string().min(1).max(160),
  role: z.string().min(1).max(160),
  ctcLabel: z.string().max(60).default(""),
  location: z.string().max(120).default(""),
  eligibility: z.string().max(400).default(""),
  minCgpa: z.number().min(0).max(10).default(0),
  description: z.string().max(2000).default(""),
  logoUrl: optionalUrl,
  applyUrl: optionalUrl,
  deadline: z.coerce.date().nullish(),
  isOpen: z.boolean().default(true),
  order: z.number().int().default(0),
});
export const placementDriveUpdate = placementDriveCreate.partial();

export const applicationCreate = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().min(7).max(20),
  program: z.string().min(1).max(120),
  message: z.string().max(1000).default(""),
});
export const applicationUpdate = applicationCreate.partial().extend({
  status: z.enum(["NEW", "REVIEWING", "ACCEPTED", "REJECTED"]).optional(),
});

export const assistantMessage = z.object({
  message: z.string().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "model"]),
        text: z.string().min(1).max(4000),
      })
    )
    .max(12)
    .default([]),
});

export const settingUpdate = z.object({
  value: z.any(),
});
