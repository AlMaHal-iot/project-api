import { pgTable, serial, text, integer, timestamp } from 'drizzle-orm/pg-core';

// Table 1 : Utilisateurs
export const users = pgTable('users', {
  id: serial('id').primaryKey(), // Auto-incrémenté (clé primaire)
  username: text('username').notNull().unique(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Table 2 : Matchs (exemple avec une clé étrangère vers users)
export const matches = pgTable('matches', {
  id: serial('id').primaryKey(),
  winnerId: integer('winner_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  score: text('score').notNull(), // ex: "21-18, 21-15"
  playedAt: timestamp('played_at').defaultNow().notNull(),
});
