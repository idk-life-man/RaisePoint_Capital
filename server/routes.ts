import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { pt4AnalyzerService } from "./pt4-analyzer";
import multer from "multer";
import { insertPlayerSchema, insertContractSchema, insertSessionSchema, insertMessageSchema } from "@shared/schema";

export function registerRoutes(app: Express): Server {
  // Authentication routes
  setupAuth(app);

  // Player routes
  app.get("/api/players", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const players = await storage.getTopPlayers(limit);
      res.json(players);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch players" });
    }
  });

  app.get("/api/players/:id", async (req, res) => {
    try {
      const player = await storage.getPlayer(req.params.id);
      if (!player) {
        return res.status(404).json({ message: "Player not found" });
      }
      const stats = await storage.getPlayerPerformanceStats(player.id);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch player" });
    }
  });

  app.post("/api/players", async (req, res) => {
    try {
      const validatedData = insertPlayerSchema.parse(req.body);
      const player = await storage.createPlayer(validatedData);
      res.status(201).json(player);
    } catch (error) {
      res.status(400).json({ message: "Invalid player data" });
    }
  });

  app.put("/api/players/:id", async (req, res) => {
    try {
      const validatedData = insertPlayerSchema.partial().parse(req.body);
      const player = await storage.updatePlayer(req.params.id, validatedData);
      if (!player) {
        return res.status(404).json({ message: "Player not found" });
      }
      res.json(player);
    } catch (error) {
      res.status(400).json({ message: "Invalid player data" });
    }
  });

  // Contract routes
  app.get("/api/contracts", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const contracts = await storage.getContractsByInvestor(req.user!.id);
      res.json(contracts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch contracts" });
    }
  });

  app.post("/api/contracts", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validatedData = insertContractSchema.parse({
        ...req.body,
        investorId: req.user!.id,
      });
      const contract = await storage.createContract(validatedData);
      res.status(201).json(contract);
    } catch (error) {
      res.status(400).json({ message: "Invalid contract data" });
    }
  });

  // Session routes
  app.get("/api/sessions/recent", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const sessions = await storage.getRecentSessions(limit);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  app.post("/api/sessions", async (req, res) => {
    try {
      const validatedData = insertSessionSchema.parse(req.body);
      const session = await storage.createSession(validatedData);
      res.status(201).json(session);
    } catch (error) {
      res.status(400).json({ message: "Invalid session data" });
    }
  });

  // Portfolio routes
  app.get("/api/portfolio", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const stats = await storage.getPortfolioStats(req.user!.id);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch portfolio" });
    }
  });

  // Message routes
  app.get("/api/messages", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const messages = await storage.getMessagesByUser(req.user!.id);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.get("/api/messages/unread-count", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const count = await storage.getUnreadMessagesCount(req.user!.id);
      res.json({ count });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch unread count" });
    }
  });

  app.post("/api/messages", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validatedData = insertMessageSchema.parse({
        ...req.body,
        senderId: req.user!.id,
      });
      const message = await storage.createMessage(validatedData);
      res.status(201).json(message);
    } catch (error) {
      res.status(400).json({ message: "Invalid message data" });
    }
  });

  app.put("/api/messages/:id/read", async (req, res) => {
    try {
      await storage.markMessageAsRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to mark message as read" });
    }
  });

  // Dashboard analytics
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const portfolioStats = await storage.getPortfolioStats(req.user!.id);
      const topPlayers = await storage.getTopPlayers(5);
      const recentSessions = await storage.getRecentSessions(10);
      const unreadCount = await storage.getUnreadMessagesCount(req.user!.id);

      res.json({
        portfolio: portfolioStats,
        topPlayers,
        recentActivity: recentSessions,
        unreadMessages: unreadCount,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Set up multer for file uploads
  const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
  });

  // PokerTracker 4 Report Upload endpoint for MTT analysis
  app.post("/api/pt4-reports/upload", upload.single('file'), async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      if (!req.file) {
        return res.status(400).json({ error: "No PT4 report file uploaded" });
      }

      // Get player ID for current user
      const player = await storage.getPlayerByUserId(req.user.id);
      if (!player) {
        return res.status(404).json({ error: "Player profile not found" });
      }

      const result = await pt4AnalyzerService.analyzePT4Report(
        player.id,
        req.file.buffer.toString('utf8')
      );

      res.json(result);
      
    } catch (error) {
      console.error('PT4 report upload error:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "PT4 report processing failed" 
      });
    }
  });

  // Get player tournament statistics
  app.get("/api/players/:id/tournament-stats", async (req, res) => {
    try {
      const stats = await pt4AnalyzerService.getPlayerTournamentStats(req.params.id);
      if (!stats) {
        return res.status(404).json({ message: "No tournament data found for player" });
      }
      res.json(stats);
    } catch (error) {
      console.error('Error fetching tournament stats:', error);
      res.status(500).json({ message: "Failed to fetch tournament statistics" });
    }
  });

  // Get player edge score
  app.get("/api/players/:id/edge-score", async (req, res) => {
    try {
      const edgeScore = await pt4AnalyzerService.getPlayerEdgeScore(req.params.id);
      if (!edgeScore) {
        return res.status(404).json({ message: "No edge score found for player" });
      }
      res.json(edgeScore);
    } catch (error) {
      console.error('Error fetching edge score:', error);
      res.status(500).json({ message: "Failed to fetch edge score" });
    }
  });

  // Update tournament result (manual updates by players)
  app.put("/api/tournament-results/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const result = await pt4AnalyzerService.updateTournamentResult(req.params.id, req.body);
      res.json(result);
    } catch (error) {
      console.error('Error updating tournament result:', error);
      res.status(500).json({ message: "Failed to update tournament result" });
    }
  });

  // Get recent tournament results for a player
  app.get("/api/players/:id/recent-tournaments", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const results = await pt4AnalyzerService.getRecentTournamentResults(req.params.id, limit);
      res.json(results);
    } catch (error) {
      console.error('Error fetching recent tournaments:', error);
      res.status(500).json({ message: "Failed to fetch recent tournaments" });
    }
  });

  // Get hand histories for a player
  app.get("/api/hand-histories/:playerId", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const { playerId } = req.params;
      const limit = parseInt(req.query.limit as string) || 100;
      
      const hands = await storage.getHandHistoriesByPlayer(playerId, limit);
      res.json(hands);
      
    } catch (error) {
      console.error('Error fetching hand histories:', error);
      res.status(500).send('Internal server error');
    }
  });

  // Trigger player MTT analysis
  app.post("/api/players/:playerId/analyze", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const { playerId } = req.params;
      
      // Get tournament stats and edge score for existing tournaments
      const stats = await pt4AnalyzerService.getPlayerTournamentStats(playerId);
      const edgeScore = await pt4AnalyzerService.getPlayerEdgeScore(playerId);
      
      res.json({
        stats,
        edgeScore,
        message: stats ? "Tournament analysis updated" : "No tournament data available - please upload PT4 report"
      });
      
    } catch (error) {
      console.error('Analysis error:', error);
      res.status(500).json({ error: "Analysis failed" });
    }
  });

  // Get player analysis
  app.get("/api/players/:playerId/analysis", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const { playerId } = req.params;
      
      const analysis = await storage.getPlayerAnalysis(playerId);
      if (!analysis) {
        return res.status(404).json({ error: "No analysis found" });
      }
      
      res.json(analysis);
      
    } catch (error) {
      console.error('Error fetching analysis:', error);
      res.status(500).send('Internal server error');
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
