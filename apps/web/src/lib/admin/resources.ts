/**
 * Single source of truth for the admin CMS. Each resource definition drives
 * its sidebar entry, list table, and create/edit form - so all content types
 * get consistent, production-grade screens from one config.
 */
import {
  Newspaper,
  CalendarDays,
  Building2,
  GraduationCap,
  Users,
  BarChart3,
  Briefcase,
  Quote,
  Images,
  Megaphone,
  Bell,
  ClipboardList,
  Building,
  Library,
  type LucideIcon,
} from "lucide-react";

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "url"
  | "switch"
  | "select"
  | "date";

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  help?: string;
  options?: { value: string; label: string }[];
  /** Load select options from another resource (uses id + its titleField). */
  optionsFrom?: string;
  defaultValue?: string | number | boolean;
  colSpan?: 1 | 2;
};

export type ColumnDef = {
  key: string;
  label: string;
  type?: "text" | "badge" | "boolean" | "image" | "date";
};

export type ResourceDef = {
  key: string;
  label: string;
  singular: string;
  endpoint: string;
  icon: LucideIcon;
  titleField: string;
  description: string;
  columns: ColumnDef[];
  fields: FieldDef[];
};

export const resources: ResourceDef[] = [
  {
    key: "news",
    label: "News",
    singular: "News article",
    endpoint: "/api/admin/news",
    icon: Newspaper,
    titleField: "title",
    description: "Announcements and press shown in the newsroom and on the homepage.",
    columns: [
      { key: "title", label: "Title" },
      { key: "category", label: "Category", type: "badge" },
      { key: "isPublished", label: "Published", type: "boolean" },
      { key: "publishedAt", label: "Date", type: "date" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, colSpan: 2 },
      { name: "excerpt", label: "Excerpt", type: "textarea", required: true, colSpan: 2 },
      { name: "body", label: "Body", type: "textarea", colSpan: 2 },
      { name: "category", label: "Category", type: "text", defaultValue: "General" },
      { name: "coverImage", label: "Cover image URL", type: "url" },
      { name: "isPublished", label: "Published", type: "switch", defaultValue: true },
    ],
  },
  {
    key: "applications",
    label: "Applications",
    singular: "Application",
    endpoint: "/api/admin/applications",
    icon: ClipboardList,
    titleField: "name",
    description: "Admission applications submitted from the public site. Review and update status.",
    columns: [
      { key: "name", label: "Applicant" },
      { key: "program", label: "Program", type: "badge" },
      { key: "email", label: "Email" },
      { key: "status", label: "Status", type: "badge" },
      { key: "createdAt", label: "Received", type: "date" },
    ],
    fields: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "email", label: "Email", type: "text", required: true },
      { name: "phone", label: "Phone", type: "text", required: true },
      { name: "program", label: "Program", type: "text", required: true, colSpan: 2 },
      { name: "message", label: "Message", type: "textarea", colSpan: 2 },
      { name: "status", label: "Status", type: "select", defaultValue: "NEW", options: [
        { value: "NEW", label: "New" },
        { value: "REVIEWING", label: "Reviewing" },
        { value: "ACCEPTED", label: "Accepted" },
        { value: "REJECTED", label: "Rejected" },
      ] },
    ],
  },
  {
    key: "notices",
    label: "Notices",
    singular: "Notice",
    endpoint: "/api/admin/notices",
    icon: Bell,
    titleField: "title",
    description: "Announcements shown in the student/faculty portal, targeted by audience.",
    columns: [
      { key: "title", label: "Title" },
      { key: "category", label: "Category", type: "badge" },
      { key: "audience", label: "Audience", type: "badge" },
      { key: "pinned", label: "Pinned", type: "boolean" },
      { key: "isPublished", label: "Published", type: "boolean" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, colSpan: 2 },
      { name: "body", label: "Body", type: "textarea", colSpan: 2 },
      { name: "category", label: "Category", type: "text", defaultValue: "General", help: "e.g. Academic, Exam, Event, Placement" },
      { name: "audience", label: "Audience", type: "select", defaultValue: "ALL", options: [
        { value: "ALL", label: "Everyone" },
        { value: "STUDENT", label: "Students" },
        { value: "FACULTY", label: "Faculty" },
      ] },
      { name: "pinned", label: "Pin to top", type: "switch", defaultValue: false },
      { name: "isPublished", label: "Published", type: "switch", defaultValue: true },
    ],
  },
  {
    key: "events",
    label: "Events",
    singular: "Event",
    endpoint: "/api/admin/events",
    icon: CalendarDays,
    titleField: "title",
    description: "Upcoming events surfaced on the homepage and events page.",
    columns: [
      { key: "title", label: "Title" },
      { key: "category", label: "Category", type: "badge" },
      { key: "startsAt", label: "Starts", type: "date" },
      { key: "isPublished", label: "Published", type: "boolean" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, colSpan: 2 },
      { name: "description", label: "Description", type: "textarea", colSpan: 2 },
      { name: "category", label: "Category", type: "text", defaultValue: "Event" },
      { name: "location", label: "Location", type: "text" },
      { name: "startsAt", label: "Starts at", type: "date", required: true },
      { name: "endsAt", label: "Ends at", type: "date" },
      { name: "coverImage", label: "Cover image URL", type: "url", colSpan: 2 },
      { name: "isPublished", label: "Published", type: "switch", defaultValue: true },
    ],
  },
  {
    key: "departments",
    label: "Departments",
    singular: "Department",
    endpoint: "/api/admin/departments",
    icon: Building2,
    titleField: "name",
    description: "Academic departments. Courses and faculty link back to these.",
    columns: [
      { key: "name", label: "Name" },
      { key: "hodName", label: "Head of Dept." },
      { key: "order", label: "Order" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, colSpan: 2 },
      { name: "description", label: "Description", type: "textarea", colSpan: 2 },
      { name: "icon", label: "Icon name (lucide)", type: "text", defaultValue: "Cpu", help: "e.g. Cpu, Cog, FlaskConical" },
      { name: "hodName", label: "Head of Department", type: "text" },
      { name: "order", label: "Display order", type: "number", defaultValue: 0 },
    ],
  },
  {
    key: "courses",
    label: "Courses",
    singular: "Course",
    endpoint: "/api/admin/courses",
    icon: GraduationCap,
    titleField: "title",
    description: "Degree programs displayed on the academics page.",
    columns: [
      { key: "title", label: "Title" },
      { key: "level", label: "Level", type: "badge" },
      { key: "seats", label: "Seats" },
      { key: "isPublished", label: "Published", type: "boolean" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, colSpan: 2 },
      { name: "description", label: "Description", type: "textarea", colSpan: 2 },
      { name: "level", label: "Level", type: "select", defaultValue: "B.Tech", options: [
        { value: "B.Tech", label: "B.Tech" },
        { value: "M.Tech", label: "M.Tech" },
        { value: "MBA", label: "MBA" },
        { value: "B.Sc", label: "B.Sc" },
        { value: "Ph.D", label: "Ph.D" },
      ] },
      { name: "durationLabel", label: "Duration", type: "text", defaultValue: "4 years" },
      { name: "seats", label: "Seats", type: "number", defaultValue: 60 },
      { name: "icon", label: "Icon name (lucide)", type: "text", defaultValue: "Cpu" },
      { name: "departmentId", label: "Department", type: "select", optionsFrom: "departments" },
      { name: "order", label: "Display order", type: "number", defaultValue: 0 },
      { name: "isPublished", label: "Published", type: "switch", defaultValue: true },
    ],
  },
  {
    key: "faculty",
    label: "Faculty",
    singular: "Faculty member",
    endpoint: "/api/admin/faculty",
    icon: Users,
    titleField: "name",
    description: "Faculty profiles linked to departments.",
    columns: [
      { key: "name", label: "Name" },
      { key: "designation", label: "Designation" },
      { key: "order", label: "Order" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, colSpan: 2 },
      { name: "designation", label: "Designation", type: "text", defaultValue: "Assistant Professor" },
      { name: "email", label: "Email", type: "text" },
      { name: "photoUrl", label: "Photo URL", type: "url", colSpan: 2 },
      { name: "bio", label: "Bio", type: "textarea", colSpan: 2 },
      { name: "departmentId", label: "Department", type: "select", optionsFrom: "departments" },
      { name: "order", label: "Display order", type: "number", defaultValue: 0 },
    ],
  },
  {
    key: "stats",
    label: "Statistics",
    singular: "Statistic",
    endpoint: "/api/admin/stats",
    icon: BarChart3,
    titleField: "label",
    description: "Animated figures on the homepage and placements band.",
    columns: [
      { key: "label", label: "Label" },
      { key: "value", label: "Value" },
      { key: "group", label: "Group", type: "badge" },
      { key: "order", label: "Order" },
    ],
    fields: [
      { name: "label", label: "Label", type: "text", required: true, colSpan: 2 },
      { name: "value", label: "Value", type: "number", required: true },
      { name: "group", label: "Group", type: "select", defaultValue: "HOME", options: [
        { value: "HOME", label: "Homepage" },
        { value: "PLACEMENT", label: "Placements" },
      ] },
      { name: "prefix", label: "Prefix", type: "text", help: "e.g. ₹" },
      { name: "suffix", label: "Suffix", type: "text", help: "e.g. %, + , LPA" },
      { name: "decimals", label: "Decimal places", type: "number", defaultValue: 0 },
      { name: "order", label: "Display order", type: "number", defaultValue: 0 },
    ],
  },
  {
    key: "placement-drives",
    label: "Placement Drives",
    singular: "Placement drive",
    endpoint: "/api/admin/placement-drives",
    icon: Building,
    titleField: "company",
    description: "Campus recruitment drives shown to students in the portal.",
    columns: [
      { key: "company", label: "Company" },
      { key: "role", label: "Role" },
      { key: "ctcLabel", label: "CTC", type: "badge" },
      { key: "deadline", label: "Deadline", type: "date" },
      { key: "isOpen", label: "Open", type: "boolean" },
    ],
    fields: [
      { name: "company", label: "Company", type: "text", required: true },
      { name: "role", label: "Role", type: "text", required: true },
      { name: "ctcLabel", label: "CTC", type: "text", placeholder: "₹18 LPA" },
      { name: "location", label: "Location", type: "text", placeholder: "Bengaluru / Remote" },
      { name: "eligibility", label: "Eligibility", type: "textarea", colSpan: 2, help: "e.g. CSE/ECE, no active backlogs" },
      { name: "minCgpa", label: "Minimum CGPA", type: "number", defaultValue: 0 },
      { name: "description", label: "Description", type: "textarea", colSpan: 2 },
      { name: "logoUrl", label: "Logo URL", type: "url" },
      { name: "applyUrl", label: "Apply link", type: "url" },
      { name: "deadline", label: "Application deadline", type: "date" },
      { name: "isOpen", label: "Open for applications", type: "switch", defaultValue: true },
      { name: "order", label: "Display order", type: "number", defaultValue: 0 },
    ],
  },
  {
    key: "recruiters",
    label: "Recruiters",
    singular: "Recruiter",
    endpoint: "/api/admin/recruiters",
    icon: Briefcase,
    titleField: "name",
    description: "Logos shown in the recruiter marquee.",
    columns: [
      { key: "name", label: "Name" },
      { key: "order", label: "Order" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, colSpan: 2 },
      { name: "logoUrl", label: "Logo URL", type: "url", colSpan: 2 },
      { name: "order", label: "Display order", type: "number", defaultValue: 0 },
    ],
  },
  {
    key: "alumni",
    label: "Alumni",
    singular: "Alumnus",
    endpoint: "/api/admin/alumni",
    icon: GraduationCap,
    titleField: "name",
    description: "Alumni directory profiles shown on the public alumni page.",
    columns: [
      { key: "name", label: "Name" },
      { key: "batchYear", label: "Batch", type: "badge" },
      { key: "company", label: "Company" },
      { key: "featured", label: "Featured", type: "boolean" },
    ],
    fields: [
      { name: "name", label: "Full name", type: "text", required: true, colSpan: 2 },
      { name: "batchYear", label: "Batch year", type: "number", required: true },
      { name: "program", label: "Program", type: "text", placeholder: "B.Tech CSE" },
      { name: "company", label: "Company", type: "text" },
      { name: "role", label: "Role", type: "text" },
      { name: "location", label: "Location", type: "text" },
      { name: "photoUrl", label: "Photo URL", type: "url", colSpan: 2 },
      { name: "linkedinUrl", label: "LinkedIn URL", type: "url", colSpan: 2 },
      { name: "quote", label: "Quote", type: "textarea", colSpan: 2 },
      { name: "featured", label: "Featured", type: "switch", defaultValue: false },
      { name: "order", label: "Display order", type: "number", defaultValue: 0 },
    ],
  },
  {
    key: "testimonials",
    label: "Testimonials",
    singular: "Testimonial",
    endpoint: "/api/admin/testimonials",
    icon: Quote,
    titleField: "name",
    description: "Student and alumni quotes.",
    columns: [
      { key: "name", label: "Name" },
      { key: "role", label: "Role" },
      { key: "isPublished", label: "Published", type: "boolean" },
    ],
    fields: [
      { name: "quote", label: "Quote", type: "textarea", required: true, colSpan: 2 },
      { name: "name", label: "Name", type: "text", required: true },
      { name: "role", label: "Role / affiliation", type: "text", required: true },
      { name: "avatarUrl", label: "Avatar URL", type: "url", colSpan: 2 },
      { name: "order", label: "Display order", type: "number", defaultValue: 0 },
      { name: "isPublished", label: "Published", type: "switch", defaultValue: true },
    ],
  },
  {
    key: "library-resources",
    label: "Library",
    singular: "Library resource",
    endpoint: "/api/admin/library-resources",
    icon: Library,
    titleField: "title",
    description: "Digital library catalog - ebooks, journals, question papers, and notes.",
    columns: [
      { key: "title", label: "Title" },
      { key: "type", label: "Type", type: "badge" },
      { key: "subject", label: "Subject", type: "badge" },
      { key: "year", label: "Year" },
      { key: "available", label: "Available", type: "boolean" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, colSpan: 2 },
      { name: "author", label: "Author", type: "text" },
      { name: "type", label: "Type", type: "select", defaultValue: "EBOOK", options: [
        { value: "BOOK", label: "Book" },
        { value: "EBOOK", label: "E-book" },
        { value: "JOURNAL", label: "Journal" },
        { value: "PAPER", label: "Question paper" },
        { value: "NOTES", label: "Lecture notes" },
      ] },
      { name: "subject", label: "Subject", type: "text", defaultValue: "General" },
      { name: "year", label: "Year", type: "number" },
      { name: "url", label: "Resource URL", type: "url", colSpan: 2 },
      { name: "available", label: "Available", type: "switch", defaultValue: true },
      { name: "order", label: "Display order", type: "number", defaultValue: 0 },
    ],
  },
  {
    key: "gallery",
    label: "Gallery",
    singular: "Gallery image",
    endpoint: "/api/admin/gallery",
    icon: Images,
    titleField: "alt",
    description: "Campus gallery images on the homepage and campus-life page.",
    columns: [
      { key: "src", label: "Image", type: "image" },
      { key: "alt", label: "Alt text" },
      { key: "span", label: "Span", type: "badge" },
      { key: "order", label: "Order" },
    ],
    fields: [
      { name: "src", label: "Image URL", type: "url", required: true, colSpan: 2 },
      { name: "alt", label: "Alt text", type: "text", required: true, colSpan: 2 },
      { name: "span", label: "Grid span", type: "select", options: [
        { value: "", label: "Normal" },
        { value: "tall", label: "Tall" },
        { value: "wide", label: "Wide" },
      ] },
      { name: "order", label: "Display order", type: "number", defaultValue: 0 },
    ],
  },
  {
    key: "banners",
    label: "Banners",
    singular: "Banner",
    endpoint: "/api/admin/banners",
    icon: Megaphone,
    titleField: "title",
    description: "Promotional banners (used by campaigns and announcements).",
    columns: [
      { key: "title", label: "Title" },
      { key: "isActive", label: "Active", type: "boolean" },
      { key: "order", label: "Order" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, colSpan: 2 },
      { name: "subtitle", label: "Subtitle", type: "text", colSpan: 2 },
      { name: "imageUrl", label: "Image URL", type: "url", required: true, colSpan: 2 },
      { name: "ctaLabel", label: "Button label", type: "text" },
      { name: "ctaHref", label: "Button link", type: "text" },
      { name: "isActive", label: "Active", type: "switch", defaultValue: true },
      { name: "order", label: "Display order", type: "number", defaultValue: 0 },
    ],
  },
];

export function getResource(key: string): ResourceDef | undefined {
  return resources.find((r) => r.key === key);
}
