import { createInsertSchema } from "drizzle-zod";
import { integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { z } from "zod/v4";

export const calendarCommentsTable = pgTable("calendar_comments", {
  id: serial("id").primaryKey(),
  day: integer("day").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCalendarCommentSchema = createInsertSchema(calendarCommentsTable).omit({
  id: true,
  createdAt: true,
});

export type InsertCalendarComment = z.infer<typeof insertCalendarCommentSchema>;
export type CalendarComment = typeof calendarCommentsTable.$inferSelect;
