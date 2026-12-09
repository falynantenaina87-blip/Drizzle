import { pgTable, text, jsonb, timestamp } from 'drizzle-orm/pg-core';
import type { Project } from '@/domain/project';

export const projectArchives = pgTable('project_archives', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  document: jsonb('document').$type<Project>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
