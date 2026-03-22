import {
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const userProfiles = pgTable("user_profiles", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  interests: text("interests").notNull().default("[]"),
  background: text("background").notNull().default(""),
  goals: text("goals").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const speakers = pgTable("speakers", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  headline: text("headline"),
  currentCompany: text("current_company"),
  currentTitle: text("current_title"),
  location: text("location"),
  linkedinUrl: text("linkedin_url"),
  linkedinUrn: text("linkedin_urn"),
  summary: text("summary"),
  skillsJson: text("skills_json").notNull().default("[]"),
  employerJson: text("employer_json").notNull().default("[]"),
  educationJson: text("education_json").notNull().default("[]"),
  twitterHandle: text("twitter_handle"),
  recentTopicsJson: text("recent_topics_json").notNull().default("[]"),
  rawProfileJson: text("raw_profile_json").notNull().default("{}"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
