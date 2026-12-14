import { pgTable, pgEnum, uuid, text, integer, boolean, timestamp, jsonb, serial } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["platform_admin", "agency_owner", "agency_staff", "client"]);
export const clientStatusEnum = pgEnum("client_status", ["onboarding", "active", "paused", "cancelled"]);
export const packageEnum = pgEnum("package", ["starter", "growth", "pro"]);
export const industryEnum = pgEnum("industry", ["restaurant", "clinic", "real_estate", "retail"]);
export const siteStatusEnum = pgEnum("site_status", ["draft", "publishing", "live", "failed"]);
export const invoiceStatusEnum = pgEnum("invoice_status", ["draft", "sent", "paid", "overdue"]);

const created = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

/** One row only: the platform-wide configuration chosen in the setup wizard. */
export const platformSettings = pgTable("platform_settings", {
  id: integer("id").primaryKey().default(1),
  name: text("name").notNull(),
  currency: text("currency").notNull(),
  locales: text("locales").array().notNull(),
  defaultLocale: text("default_locale").notNull(),
  allowAgencySignup: boolean("allow_agency_signup").notNull().default(true),
  createdAt: created(),
});

export const agencies = pgTable("agencies", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  currency: text("currency").notNull(),
  locale: text("locale").notNull(),
  plan: text("plan").notNull().default("trial"),
  active: boolean("active").notNull().default(true),
  /** Hetzner Cloud API token, encrypted with APP_SECRET (AES-256-GCM). */
  hetznerTokenEnc: text("hetzner_token_enc"),
  /** Private SSH key used to publish to this agency's servers, encrypted. */
  sshPrivateKeyEnc: text("ssh_private_key_enc"),
  sshPublicKey: text("ssh_public_key"),
  createdAt: created(),
});

export const clients = pgTable("clients", {
  id: uuid("id").primaryKey().defaultRandom(),
  agencyId: uuid("agency_id").notNull().references(() => agencies.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  industry: industryEnum("industry").notNull(),
  package: packageEnum("package").notNull().default("starter"),
  /** Monthly fee in minor units (cents) of the agency currency. */
  monthlyFee: integer("monthly_fee").notNull().default(0),
  status: clientStatusEnum("status").notNull().default("onboarding"),
  contactEmail: text("contact_email"),
  locale: text("locale").notNull(),
  lastActiveAt: timestamp("last_active_at", { withTimezone: true }),
  createdAt: created(),
});

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull(),
  agencyId: uuid("agency_id").references(() => agencies.id, { onDelete: "cascade" }),
  clientId: uuid("client_id").references(() => clients.id, { onDelete: "cascade" }),
  locale: text("locale"),
  createdAt: created(),
});

export const sessions = pgTable("sessions", {
  /** SHA-256 of the session token; the raw token only lives in the cookie. */
  id: text("id").primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: created(),
});

export const servers = pgTable("servers", {
  id: uuid("id").primaryKey().defaultRandom(),
  agencyId: uuid("agency_id").notNull().references(() => agencies.id, { onDelete: "cascade" }),
  hetznerId: integer("hetzner_id").notNull(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  serverType: text("server_type").notNull(),
  ipv4: text("ipv4"),
  /** SSH host key fingerprint, pinned on first successful connection. */
  hostFingerprint: text("host_fingerprint"),
  status: text("status").notNull().default("initializing"),
  createdAt: created(),
});

export const sites = pgTable("sites", {
  id: uuid("id").primaryKey().defaultRandom(),
  agencyId: uuid("agency_id").notNull().references(() => agencies.id, { onDelete: "cascade" }),
  clientId: uuid("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
  serverId: uuid("server_id").references(() => servers.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  domain: text("domain"),
  template: industryEnum("template").notNull(),
  locale: text("locale").notNull(),
  /** Editable page content (the mini CMS). Shape: SiteContent in src/lib/templates. */
  content: jsonb("content").notNull(),
  status: siteStatusEnum("status").notNull().default("draft"),
  lastPublishedAt: timestamp("last_published_at", { withTimezone: true }),
  createdAt: created(),
});

export const deployments = pgTable("deployments", {
  id: uuid("id").primaryKey().defaultRandom(),
  siteId: uuid("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("queued"),
  log: text("log").notNull().default(""),
  startedAt: created(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
});

export const invoices = pgTable("invoices", {
  id: uuid("id").primaryKey().defaultRandom(),
  agencyId: uuid("agency_id").notNull().references(() => agencies.id, { onDelete: "cascade" }),
  clientId: uuid("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
  number: text("number").notNull(),
  amount: integer("amount").notNull(),
  currency: text("currency").notNull(),
  status: invoiceStatusEnum("status").notNull().default("draft"),
  issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
  dueAt: timestamp("due_at", { withTimezone: true }).notNull(),
  paidAt: timestamp("paid_at", { withTimezone: true }),
});

export const auditLog = pgTable("audit_log", {
  id: serial("id").primaryKey(),
  agencyId: uuid("agency_id").references(() => agencies.id, { onDelete: "cascade" }),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  detail: text("detail").notNull().default(""),
  createdAt: created(),
});

export const campaignStatusEnum = pgEnum("campaign_status", ["queued", "writing", "rendering", "ready", "failed"]);

/** A content campaign generated in the Content Studio: copy plus rendered posts, carousel and reel. */
export const campaigns = pgTable("campaigns", {
  id: uuid("id").primaryKey().defaultRandom(),
  agencyId: uuid("agency_id").notNull().references(() => agencies.id, { onDelete: "cascade" }),
  clientId: uuid("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
  siteId: uuid("site_id").references(() => sites.id, { onDelete: "set null" }),
  title: text("title").notNull().default(""),
  goal: text("goal").notNull().default(""),
  locale: text("locale").notNull(),
  /** "ai" (Claude) or "rules" (no API key configured). */
  source: text("source").notNull().default(""),
  /** Shape: Campaign in src/design/library. */
  data: jsonb("data"),
  status: campaignStatusEnum("status").notNull().default("queued"),
  log: text("log").notNull().default(""),
  createdAt: created(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
});

/** A rendered file (PNG or MP4) belonging to a campaign. Bytes live on disk under STORAGE_DIR. */
export const assets = pgTable("assets", {
  id: uuid("id").primaryKey().defaultRandom(),
  agencyId: uuid("agency_id").notNull().references(() => agencies.id, { onDelete: "cascade" }),
  campaignId: uuid("campaign_id").notNull().references(() => campaigns.id, { onDelete: "cascade" }),
  /** post | slide | reel */
  kind: text("kind").notNull(),
  name: text("name").notNull(),
  format: text("format").notNull(),
  caption: text("caption").notNull().default(""),
  mime: text("mime").notNull(),
  path: text("path").notNull(),
  bytes: integer("bytes").notNull(),
  position: integer("position").notNull().default(0),
  createdAt: created(),
});
