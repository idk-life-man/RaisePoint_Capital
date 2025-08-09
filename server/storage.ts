import { users, players, contracts, sessions, portfolios, messages, handHistories, playerAnalysis, type User, type InsertUser, type Player, type InsertPlayer, type Contract, type InsertContract, type Session, type InsertSession, type Portfolio, type InsertPortfolio, type Message, type InsertMessage, type HandHistory, type InsertHandHistory, type PlayerAnalysis, type InsertPlayerAnalysis } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, count } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  
  // Player operations
  getPlayer(id: string): Promise<Player | undefined>;
  getPlayerByUserId(userId: string): Promise<Player | undefined>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: string, player: Partial<InsertPlayer>): Promise<Player | undefined>;
  getTopPlayers(limit: number): Promise<Player[]>;
  
  // Contract operations
  getContract(id: string): Promise<Contract | undefined>;
  getContractsByInvestor(investorId: string): Promise<Contract[]>;
  getContractsByPlayer(playerId: string): Promise<Contract[]>;
  createContract(contract: InsertContract): Promise<Contract>;
  updateContract(id: string, contract: Partial<InsertContract>): Promise<Contract | undefined>;
  
  // Session operations
  getSession(id: string): Promise<Session | undefined>;
  getSessionsByPlayer(playerId: string, limit?: number): Promise<Session[]>;
  getSessionsByContract(contractId: string): Promise<Session[]>;
  createSession(session: InsertSession): Promise<Session>;
  getRecentSessions(limit: number): Promise<Session[]>;
  
  // Portfolio operations
  getPortfolio(investorId: string): Promise<Portfolio | undefined>;
  createPortfolio(portfolio: InsertPortfolio): Promise<Portfolio>;
  updatePortfolio(investorId: string, portfolio: Partial<InsertPortfolio>): Promise<Portfolio | undefined>;
  
  // Message operations
  getMessagesByUser(userId: string): Promise<Message[]>;
  getUnreadMessagesCount(userId: string): Promise<number>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessageAsRead(id: string): Promise<void>;
  
  // Analytics
  getPortfolioStats(investorId: string): Promise<any>;
  getPlayerPerformanceStats(playerId: string): Promise<any>;
  
  // Hand History operations
  createHandHistory(handHistory: InsertHandHistory): Promise<HandHistory>;
  getHandHistoriesByPlayer(playerId: string, limit?: number): Promise<HandHistory[]>;
  getHandHistoryById(id: string): Promise<HandHistory | undefined>;
  
  // Player Analysis operations
  createPlayerAnalysis(analysis: InsertPlayerAnalysis): Promise<PlayerAnalysis>;
  getPlayerAnalysis(playerId: string): Promise<PlayerAnalysis | undefined>;
  getLatestPlayerAnalysis(playerId: string): Promise<PlayerAnalysis | undefined>;
  updatePlayerAnalysis(playerId: string, analysis: Partial<InsertPlayerAnalysis>): Promise<PlayerAnalysis | undefined>;
  
  sessionStore: any;
}

export class DatabaseStorage implements IStorage {
  sessionStore: any;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    
    // Create portfolio for investors
    if (user.role === 'investor') {
      await this.createPortfolio({
        investorId: user.id,
      });
    }
    
    return user;
  }

  async getPlayer(id: string): Promise<Player | undefined> {
    const [player] = await db.select().from(players).where(eq(players.id, id));
    return player || undefined;
  }

  async getPlayerByUserId(userId: string): Promise<Player | undefined> {
    const [player] = await db.select().from(players).where(eq(players.userId, userId));
    return player || undefined;
  }

  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    const [player] = await db
      .insert(players)
      .values(insertPlayer)
      .returning();
    return player;
  }

  async updatePlayer(id: string, player: Partial<InsertPlayer>): Promise<Player | undefined> {
    const [updatedPlayer] = await db
      .update(players)
      .set({ ...player, updatedAt: new Date() })
      .where(eq(players.id, id))
      .returning();
    return updatedPlayer || undefined;
  }

  async getTopPlayers(limit: number): Promise<Player[]> {
    return await db.select().from(players)
      .where(eq(players.isActive, true))
      .orderBy(desc(players.overallRoi))
      .limit(limit);
  }

  async getContract(id: string): Promise<Contract | undefined> {
    const [contract] = await db.select().from(contracts).where(eq(contracts.id, id));
    return contract || undefined;
  }

  async getContractsByInvestor(investorId: string): Promise<Contract[]> {
    return await db.select().from(contracts)
      .where(eq(contracts.investorId, investorId))
      .orderBy(desc(contracts.createdAt));
  }

  async getContractsByPlayer(playerId: string): Promise<Contract[]> {
    return await db.select().from(contracts)
      .where(eq(contracts.playerId, playerId))
      .orderBy(desc(contracts.createdAt));
  }

  async createContract(insertContract: InsertContract): Promise<Contract> {
    const [contract] = await db
      .insert(contracts)
      .values(insertContract)
      .returning();
    return contract;
  }

  async updateContract(id: string, contract: Partial<InsertContract>): Promise<Contract | undefined> {
    const [updatedContract] = await db
      .update(contracts)
      .set({ ...contract, updatedAt: new Date() })
      .where(eq(contracts.id, id))
      .returning();
    return updatedContract || undefined;
  }

  async getSession(id: string): Promise<Session | undefined> {
    const [session] = await db.select().from(sessions).where(eq(sessions.id, id));
    return session || undefined;
  }

  async getSessionsByPlayer(playerId: string, limit = 50): Promise<Session[]> {
    return await db.select().from(sessions)
      .where(eq(sessions.playerId, playerId))
      .orderBy(desc(sessions.sessionDate))
      .limit(limit);
  }

  async getSessionsByContract(contractId: string): Promise<Session[]> {
    return await db.select().from(sessions)
      .where(eq(sessions.contractId, contractId))
      .orderBy(desc(sessions.sessionDate));
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const [session] = await db
      .insert(sessions)
      .values(insertSession)
      .returning();
    
    // Update player stats
    await this.updatePlayerStats(session.playerId);
    
    return session;
  }

  async getRecentSessions(limit: number): Promise<Session[]> {
    return await db.select().from(sessions)
      .orderBy(desc(sessions.sessionDate))
      .limit(limit);
  }

  async getPortfolio(investorId: string): Promise<Portfolio | undefined> {
    const [portfolio] = await db.select().from(portfolios)
      .where(eq(portfolios.investorId, investorId));
    return portfolio || undefined;
  }

  async createPortfolio(insertPortfolio: InsertPortfolio): Promise<Portfolio> {
    const [portfolio] = await db
      .insert(portfolios)
      .values(insertPortfolio)
      .returning();
    return portfolio;
  }

  async updatePortfolio(investorId: string, portfolio: Partial<InsertPortfolio>): Promise<Portfolio | undefined> {
    const [updatedPortfolio] = await db
      .update(portfolios)
      .set({ ...portfolio, updatedAt: new Date() })
      .where(eq(portfolios.investorId, investorId))
      .returning();
    return updatedPortfolio || undefined;
  }

  async getMessagesByUser(userId: string): Promise<Message[]> {
    return await db.select().from(messages)
      .where(eq(messages.receiverId, userId))
      .orderBy(desc(messages.createdAt));
  }

  async getUnreadMessagesCount(userId: string): Promise<number> {
    const [result] = await db.select({ count: count() }).from(messages)
      .where(and(eq(messages.receiverId, userId), eq(messages.isRead, false)));
    return result.count;
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const [message] = await db
      .insert(messages)
      .values(insertMessage)
      .returning();
    return message;
  }

  async markMessageAsRead(id: string): Promise<void> {
    await db.update(messages)
      .set({ isRead: true })
      .where(eq(messages.id, id));
  }

  async getPortfolioStats(investorId: string): Promise<any> {
    // Get portfolio overview
    const portfolio = await this.getPortfolio(investorId);
    const contracts = await this.getContractsByInvestor(investorId);
    
    // Calculate active stakes and unique players
    const activeContracts = contracts.filter(c => c.status === 'active');
    const uniquePlayers = new Set(activeContracts.map(c => c.playerId)).size;
    
    return {
      portfolio,
      totalStakes: contracts.length,
      activeStakes: activeContracts.length,
      uniquePlayers,
      totalInvested: contracts.reduce((sum, c) => sum + parseFloat(c.investmentAmount), 0),
    };
  }

  async getPlayerPerformanceStats(playerId: string): Promise<any> {
    const player = await this.getPlayer(playerId);
    const sessions = await this.getSessionsByPlayer(playerId, 30); // Last 30 sessions
    
    const totalProfit = sessions.reduce((sum, s) => sum + parseFloat(s.profit), 0);
    const totalHours = sessions.reduce((sum, s) => sum + parseFloat(s.duration), 0);
    const hourlyRate = totalHours > 0 ? totalProfit / totalHours : 0;
    
    return {
      player,
      recentSessions: sessions,
      monthlyProfit: totalProfit,
      monthlyHours: totalHours,
      hourlyRate,
      sessionCount: sessions.length,
    };
  }

  private async updatePlayerStats(playerId: string): Promise<void> {
    // Get all sessions for the player
    const allSessions = await this.getSessionsByPlayer(playerId, 1000);
    
    const totalProfit = allSessions.reduce((sum, s) => sum + parseFloat(s.profit), 0);
    const totalHours = allSessions.reduce((sum, s) => sum + parseFloat(s.duration), 0);
    const hourlyRate = totalHours > 0 ? totalProfit / totalHours : 0;
    
    // Calculate ROI (simplified - would need investment amounts)
    const profits = allSessions.map(s => parseFloat(s.profit));
    const variance = this.calculateVariance(profits);
    
    await this.updatePlayer(playerId, {
      totalProfit: totalProfit.toString(),
      totalSessions: allSessions.length,
      totalHours: totalHours.toString(),
      hourlyRate: hourlyRate.toString(),
      variance: variance.toString(),
    });
  }

  private calculateVariance(values: number[]): number {
    if (values.length === 0) return 0;
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    return squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
  }

  // Hand History operations
  async createHandHistory(handHistory: InsertHandHistory): Promise<HandHistory> {
    const [hand] = await db
      .insert(handHistories)
      .values(handHistory)
      .returning();
    return hand;
  }

  async getHandHistoriesByPlayer(playerId: string, limit: number = 1000): Promise<HandHistory[]> {
    return await db
      .select()
      .from(handHistories)
      .where(eq(handHistories.playerId, playerId))
      .orderBy(desc(handHistories.timestamp))
      .limit(limit);
  }

  async getHandHistoryById(id: string): Promise<HandHistory | undefined> {
    const [hand] = await db
      .select()
      .from(handHistories)
      .where(eq(handHistories.id, id));
    return hand || undefined;
  }

  // Player Analysis operations
  async createPlayerAnalysis(analysis: InsertPlayerAnalysis): Promise<PlayerAnalysis> {
    const [result] = await db
      .insert(playerAnalysis)
      .values(analysis)
      .returning();
    return result;
  }

  async getPlayerAnalysis(playerId: string): Promise<PlayerAnalysis | undefined> {
    const [analysis] = await db
      .select()
      .from(playerAnalysis)
      .where(eq(playerAnalysis.playerId, playerId))
      .orderBy(desc(playerAnalysis.analysisDate))
      .limit(1);
    return analysis || undefined;
  }

  async getLatestPlayerAnalysis(playerId: string): Promise<PlayerAnalysis | undefined> {
    return this.getPlayerAnalysis(playerId);
  }

  async updatePlayerAnalysis(playerId: string, analysisUpdate: Partial<InsertPlayerAnalysis>): Promise<PlayerAnalysis | undefined> {
    const [updated] = await db
      .update(playerAnalysis)
      .set({
        ...analysisUpdate,
        updatedAt: new Date(),
      })
      .where(eq(playerAnalysis.playerId, playerId))
      .returning();
    return updated || undefined;
  }
}

export const storage = new DatabaseStorage();
