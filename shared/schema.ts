import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, integer, jsonb, boolean, pgEnum, numeric } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { nanoid } from "nanoid";

export const userRoleEnum = pgEnum("user_role", ["investor", "player", "admin"]);
export const contractStatusEnum = pgEnum("contract_status", ["active", "completed", "terminated"]);
export const sessionStatusEnum = pgEnum("session_status", ["completed", "in_progress"]);

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  role: userRoleEnum("role").notNull().default("investor"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Players table (extended info for poker players)
export const players = pgTable("players", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  gameTypes: jsonb("game_types").notNull().default("[]"), // ["NL Hold'em", "PLO", "Tournament"]
  stakes: text("stakes"), // "1/2, 2/5, 5/10"
  hourlyRate: decimal("hourly_rate", { precision: 10, scale: 2 }),
  totalProfit: decimal("total_profit", { precision: 12, scale: 2 }).notNull().default("0"),
  totalSessions: integer("total_sessions").notNull().default(0),
  totalHours: decimal("total_hours", { precision: 10, scale: 2 }).notNull().default("0"),
  overallRoi: decimal("overall_roi", { precision: 5, scale: 2 }).notNull().default("0"),
  variance: decimal("variance", { precision: 12, scale: 2 }).notNull().default("0"),
  rating: decimal("rating", { precision: 3, scale: 1 }).notNull().default("0"), // 0-10 rating
  bio: text("bio"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Contracts table
export const contracts = pgTable("contracts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  investorId: varchar("investor_id").notNull().references(() => users.id),
  playerId: varchar("player_id").notNull().references(() => players.id),
  investmentAmount: decimal("investment_amount", { precision: 12, scale: 2 }).notNull(),
  profitShare: decimal("profit_share", { precision: 5, scale: 2 }).notNull(), // percentage
  lossLimit: decimal("loss_limit", { precision: 12, scale: 2 }),
  duration: integer("duration"), // in days
  status: contractStatusEnum("status").notNull().default("active"),
  terms: text("terms"),
  signedAt: timestamp("signed_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Gaming sessions
export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playerId: varchar("player_id").notNull().references(() => players.id),
  contractId: varchar("contract_id").references(() => contracts.id),
  gameType: text("game_type").notNull(),
  stakes: text("stakes").notNull(),
  profit: decimal("profit", { precision: 10, scale: 2 }).notNull(),
  duration: decimal("duration", { precision: 5, scale: 2 }).notNull(), // hours
  handsPlayed: integer("hands_played").default(0),
  vpip: numeric("vpip", { precision: 5, scale: 2 }),
  pfr: numeric("pfr", { precision: 5, scale: 2 }),
  location: text("location"),
  notes: text("notes"),
  status: sessionStatusEnum("status").notNull().default("completed"),
  sessionDate: timestamp("session_date").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Hand histories table for detailed analysis
export const handHistories = pgTable("hand_histories", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  playerId: varchar("player_id").notNull().references(() => players.id),
  sessionId: varchar("session_id").references(() => sessions.id),
  gameType: text("game_type").notNull(),
  stakes: text("stakes").notNull(),
  timestamp: timestamp("timestamp").notNull(),
  position: text("position").notNull(),
  holeCards: text("hole_cards").array().notNull(),
  actions: jsonb("actions").notNull(), // HandAction[]
  board: text("board").array(),
  potSize: numeric("pot_size", { precision: 10, scale: 2 }).notNull(),
  winAmount: numeric("win_amount", { precision: 10, scale: 2 }).default("0"),
  result: text("result").notNull(), // 'win' | 'loss' | 'chop'
  showdown: boolean("showdown").default(false),
  allInPreflop: boolean("all_in_preflop").default(false),
  vpip: boolean("vpip").default(false),
  pfr: boolean("pfr").default(false),
  threebet: boolean("threebet").default(false),
  fourbet: boolean("fourbet").default(false),
  cbet: boolean("cbet").default(false),
  foldToThreebet: boolean("fold_to_threebet").default(false),
  foldToCbet: boolean("fold_to_cbet").default(false),
  rawHandText: text("raw_hand_text"), // Original hand history text
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Player analysis scores table - Raise Point Capital proprietary scoring
export const playerAnalysis = pgTable("player_analysis", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  playerId: varchar("player_id").notNull().references(() => players.id),
  analysisDate: timestamp("analysis_date").defaultNow().notNull(),
  
  // Raise Point Capital Score
  overallScore: integer("overall_score").notNull(),
  technicalSkill: integer("technical_skill").notNull(),
  mentalGame: integer("mental_game").notNull(),
  adaptability: integer("adaptability").notNull(),
  consistency: integer("consistency").notNull(),
  profitability: integer("profitability").notNull(),
  riskManagement: integer("risk_management").notNull(),
  
  // Detailed breakdowns
  preflop: integer("preflop").notNull(),
  postflop: integer("postflop").notNull(),
  positionalAwareness: integer("positional_awareness").notNull(),
  bluffingSkill: integer("bluffing_skill").notNull(),
  valueExtraction: integer("value_extraction").notNull(),
  
  // Metrics
  confidence: integer("confidence").notNull(),
  sampleSize: integer("sample_size").notNull(),
  tier: text("tier").notNull(), // 'Elite' | 'Professional' | 'Skilled' | 'Recreational' | 'Beginner'
  recommendation: text("recommendation").notNull(), // 'Strong Buy' | 'Buy' | 'Hold' | 'Caution' | 'Avoid'
  investmentRisk: text("investment_risk").notNull(), // 'Low' | 'Medium' | 'High' | 'Very High'
  
  // Raw metrics stored as JSON for detailed analysis
  rawMetrics: jsonb("raw_metrics").notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Portfolio tracking
export const portfolios = pgTable("portfolios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  investorId: varchar("investor_id").notNull().references(() => users.id),
  totalInvested: decimal("total_invested", { precision: 12, scale: 2 }).notNull().default("0"),
  currentValue: decimal("current_value", { precision: 12, scale: 2 }).notNull().default("0"),
  totalProfit: decimal("total_profit", { precision: 12, scale: 2 }).notNull().default("0"),
  monthlyRoi: decimal("monthly_roi", { precision: 5, scale: 2 }).notNull().default("0"),
  riskScore: decimal("risk_score", { precision: 3, scale: 1 }).notNull().default("5"), // 1-10 scale
  diversificationScore: decimal("diversification_score", { precision: 3, scale: 1 }).notNull().default("5"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Messages/Communications
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").notNull().references(() => users.id),
  receiverId: varchar("receiver_id").notNull().references(() => users.id),
  subject: text("subject").notNull(),
  content: text("content").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  player: one(players, {
    fields: [users.id],
    references: [players.userId],
  }),
  investorContracts: many(contracts, { relationName: "investor_contracts" }),
  sentMessages: many(messages, { relationName: "sent_messages" }),
  receivedMessages: many(messages, { relationName: "received_messages" }),
  portfolio: one(portfolios, {
    fields: [users.id],
    references: [portfolios.investorId],
  }),
}));

export const playersRelations = relations(players, ({ one, many }) => ({
  user: one(users, {
    fields: [players.userId],
    references: [users.id],
  }),
  contracts: many(contracts),
  sessions: many(sessions),
}));

export const contractsRelations = relations(contracts, ({ one, many }) => ({
  investor: one(users, {
    fields: [contracts.investorId],
    references: [users.id],
    relationName: "investor_contracts",
  }),
  player: one(players, {
    fields: [contracts.playerId],
    references: [players.id],
  }),
  sessions: many(sessions),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  player: one(players, {
    fields: [sessions.playerId],
    references: [players.id],
  }),
  contract: one(contracts, {
    fields: [sessions.contractId],
    references: [contracts.id],
  }),
}));

export const portfoliosRelations = relations(portfolios, ({ one }) => ({
  investor: one(users, {
    fields: [portfolios.investorId],
    references: [users.id],
  }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
    relationName: "sent_messages",
  }),
  receiver: one(users, {
    fields: [messages.receiverId],
    references: [users.id],
    relationName: "received_messages",
  }),
}));

// Schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPlayerSchema = createInsertSchema(players).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertContractSchema = createInsertSchema(contracts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  signedAt: true,
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPortfolioSchema = createInsertSchema(portfolios).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Player = typeof players.$inferSelect;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type Contract = typeof contracts.$inferSelect;
export type InsertContract = z.infer<typeof insertContractSchema>;
export type Session = typeof sessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Portfolio = typeof portfolios.$inferSelect;
export type InsertPortfolio = z.infer<typeof insertPortfolioSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

// Hand History types
export type HandHistory = typeof handHistories.$inferSelect;
export type InsertHandHistory = typeof handHistories.$inferInsert;

// Player Analysis types  
export type PlayerAnalysis = typeof playerAnalysis.$inferSelect;
export type InsertPlayerAnalysis = typeof playerAnalysis.$inferInsert;

// Tournament Results table for MTT analysis  
export const tournamentResults = pgTable('tournament_results', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  playerId: text('player_id').references(() => players.id).notNull(),
  tournamentName: text('tournament_name').notNull(),
  tournamentType: text('tournament_type').notNull(),
  buyIn: numeric('buy_in', { precision: 10, scale: 2 }).notNull(),
  rake: numeric('rake', { precision: 10, scale: 2 }).default('0'),
  entries: integer('entries').notNull(),
  finishPosition: integer('finish_position'),
  prize: numeric('prize', { precision: 10, scale: 2 }).default('0'),
  profit: numeric('profit', { precision: 10, scale: 2 }).notNull(),
  
  // Tournament specific metrics
  inTheMoney: boolean('in_the_money').default(false),
  finalTable: boolean('final_table').default(false),
  bubble: boolean('bubble').default(false),
  
  // Session details
  sessionDate: timestamp('session_date').notNull(),
  duration: integer('duration'),
  handsPlayed: integer('hands_played'),
  
  // Advanced metrics from PT4
  vpip: numeric('vpip', { precision: 5, scale: 2 }),
  pfr: numeric('pfr', { precision: 5, scale: 2 }),
  aggressionFactor: numeric('aggression_factor', { precision: 5, scale: 2 }),
  
  // Manual update fields
  manuallyUpdated: boolean('manually_updated').default(false),
  notes: text('notes'),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Player Edge Score table for Raise Point Capital scoring
export const playerEdgeScores = pgTable('player_edge_scores', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  playerId: text('player_id').references(() => players.id).notNull(),
  
  overallScore: numeric('overall_score', { precision: 5, scale: 2 }).notNull(),
  profitability: numeric('profitability', { precision: 5, scale: 2 }).notNull(),
  consistency: numeric('consistency', { precision: 5, scale: 2 }).notNull(),
  volume: numeric('volume', { precision: 5, scale: 2 }).notNull(),
  tournamentSkill: numeric('tournament_skill', { precision: 5, scale: 2 }).notNull(),
  bankrollManagement: numeric('bankroll_management', { precision: 5, scale: 2 }).notNull(),
  riskLevel: numeric('risk_level', { precision: 5, scale: 2 }).notNull(),
  
  tier: text('tier', { enum: ['Elite', 'Strong', 'Solid', 'Developing', 'Recreational'] }).notNull(),
  recommendation: text('recommendation').notNull(),
  confidenceLevel: numeric('confidence_level', { precision: 5, scale: 2 }).notNull(),
  sampleSize: integer('sample_size').notNull(),
  
  analysisDate: timestamp('analysis_date').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Tournament Results relations
export const tournamentResultsRelations = relations(tournamentResults, ({ one }) => ({
  player: one(players, {
    fields: [tournamentResults.playerId],
    references: [players.id],
  }),
}));

// Player Edge Scores relations
export const playerEdgeScoresRelations = relations(playerEdgeScores, ({ one }) => ({
  player: one(players, {
    fields: [playerEdgeScores.playerId],
    references: [players.id],
  }),
}));

// Tournament schemas
export const insertTournamentResultSchema = createInsertSchema(tournamentResults).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPlayerEdgeScoreSchema = createInsertSchema(playerEdgeScores).omit({
  id: true,
  analysisDate: true,
  updatedAt: true,
});

// Tournament types
export type TournamentResult = typeof tournamentResults.$inferSelect;
export type InsertTournamentResult = z.infer<typeof insertTournamentResultSchema>;
export type PlayerEdgeScore = typeof playerEdgeScores.$inferSelect;
export type InsertPlayerEdgeScore = z.infer<typeof insertPlayerEdgeScoreSchema>;
