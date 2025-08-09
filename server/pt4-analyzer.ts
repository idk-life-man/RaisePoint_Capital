import { db } from "./db";
import { tournamentResults, playerEdgeScores } from "@shared/schema";
import { TournamentAnalyzer, PT4ReportParser } from "@shared/tournament-analysis";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

export class PT4AnalyzerService {
  
  async analyzePT4Report(playerId: string, csvContent: string) {
    try {
      // Parse the PT4 CSV report
      const parsedResults = PT4ReportParser.parseCSVReport(csvContent);
      
      if (parsedResults.length === 0) {
        throw new Error('No valid tournament results found in the PT4 report');
      }
      
      // Set the playerId and format for database insert
      const resultsWithPlayerId = parsedResults.map(result => ({
        ...result,
        id: nanoid(),
        playerId,
        buyIn: result.buyIn.toString(),
        rake: result.rake.toString(),
        prize: result.prize.toString(),
        profit: result.profit.toString(),
        vpip: result.vpip?.toString(),
        pfr: result.pfr?.toString(),
        aggressionFactor: result.aggressionFactor?.toString(),
      }));
      
      // Save tournament results to database
      const insertedResults = await db
        .insert(tournamentResults)
        .values(resultsWithPlayerId)
        .returning();
      
      // Get all existing results for this player to calculate comprehensive stats
      const allPlayerResults = await db
        .select()
        .from(tournamentResults)
        .where(eq(tournamentResults.playerId, playerId));
      
      // Convert to analysis format
      const analysisResults = allPlayerResults.map(result => ({
        id: result.id,
        playerId: result.playerId,
        tournamentName: result.tournamentName,
        tournamentType: result.tournamentType,
        buyIn: parseFloat(result.buyIn),
        rake: parseFloat(result.rake || '0'),
        entries: result.entries,
        finishPosition: result.finishPosition || undefined,
        prize: parseFloat(result.prize || '0'),
        profit: parseFloat(result.profit),
        inTheMoney: Boolean(result.inTheMoney),
        finalTable: Boolean(result.finalTable),
        bubble: Boolean(result.bubble),
        sessionDate: new Date(result.sessionDate),
        duration: result.duration || undefined,
        handsPlayed: result.handsPlayed || undefined,
        vpip: result.vpip ? parseFloat(result.vpip.toString()) : undefined,
        pfr: result.pfr ? parseFloat(result.pfr.toString()) : undefined,
        aggressionFactor: result.aggressionFactor ? parseFloat(result.aggressionFactor.toString()) : undefined,
      }));
      
      // Calculate player statistics and edge score
      const stats = TournamentAnalyzer.calculatePlayerStats(analysisResults);
      const edgeScore = TournamentAnalyzer.calculatePlayerEdgeScore(stats);
      
      // Save or update player edge score
      await db
        .insert(playerEdgeScores)
        .values({
          id: nanoid(),
          playerId,
          overallScore: edgeScore.overallScore.toString(),
          profitability: edgeScore.profitability.toString(),
          consistency: edgeScore.consistency.toString(),
          volume: edgeScore.volume.toString(),
          tournamentSkill: edgeScore.tournamentSkill.toString(),
          bankrollManagement: edgeScore.bankrollManagement.toString(),
          riskLevel: edgeScore.riskLevel.toString(),
          tier: edgeScore.tier,
          recommendation: edgeScore.recommendation,
          confidenceLevel: edgeScore.confidenceLevel.toString(),
          sampleSize: edgeScore.sampleSize,
        })
        .onConflictDoUpdate({
          target: playerEdgeScores.playerId,
          set: {
            overallScore: edgeScore.overallScore.toString(),
            profitability: edgeScore.profitability.toString(),
            consistency: edgeScore.consistency.toString(),
            volume: edgeScore.volume.toString(),
            tournamentSkill: edgeScore.tournamentSkill.toString(),
            bankrollManagement: edgeScore.bankrollManagement.toString(),
            riskLevel: edgeScore.riskLevel.toString(),
            tier: edgeScore.tier,
            recommendation: edgeScore.recommendation,
            confidenceLevel: edgeScore.confidenceLevel.toString(),
            sampleSize: edgeScore.sampleSize,
            updatedAt: new Date(),
          }
        });
      
      return {
        success: true,
        message: `Successfully analyzed ${insertedResults.length} tournament results`,
        stats,
        edgeScore,
        newResultsCount: insertedResults.length,
        totalResultsCount: allPlayerResults.length,
      };
      
    } catch (error) {
      console.error('PT4 Analysis Error:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to analyze PT4 report');
    }
  }
  
  async getPlayerTournamentStats(playerId: string) {
    try {
      const results = await db
        .select()
        .from(tournamentResults)
        .where(eq(tournamentResults.playerId, playerId));
      
      if (results.length === 0) {
        return null;
      }
      
      // Convert to analysis format
      const analysisResults = results.map(result => ({
        id: result.id,
        playerId: result.playerId,
        tournamentName: result.tournamentName,
        tournamentType: result.tournamentType,
        buyIn: parseFloat(result.buyIn),
        rake: parseFloat(result.rake || '0'),
        entries: result.entries,
        finishPosition: result.finishPosition || undefined,
        prize: parseFloat(result.prize || '0'),
        profit: parseFloat(result.profit),
        inTheMoney: Boolean(result.inTheMoney),
        finalTable: Boolean(result.finalTable),
        bubble: Boolean(result.bubble),
        sessionDate: new Date(result.sessionDate),
        duration: result.duration || undefined,
        handsPlayed: result.handsPlayed || undefined,
        vpip: result.vpip ? parseFloat(result.vpip.toString()) : undefined,
        pfr: result.pfr ? parseFloat(result.pfr.toString()) : undefined,
        aggressionFactor: result.aggressionFactor ? parseFloat(result.aggressionFactor.toString()) : undefined,
      }));
      
      const stats = TournamentAnalyzer.calculatePlayerStats(analysisResults);
      return stats;
      
    } catch (error) {
      console.error('Error getting player tournament stats:', error);
      throw new Error('Failed to retrieve tournament statistics');
    }
  }
  
  async getPlayerEdgeScore(playerId: string) {
    try {
      const [edgeScore] = await db
        .select()
        .from(playerEdgeScores)
        .where(eq(playerEdgeScores.playerId, playerId));
      
      return edgeScore || null;
      
    } catch (error) {
      console.error('Error getting player edge score:', error);
      return null;
    }
  }
  
  async updateTournamentResult(resultId: string, updates: any) {
    try {
      const [updatedResult] = await db
        .update(tournamentResults)
        .set({
          ...updates,
          manuallyUpdated: true,
          updatedAt: new Date(),
        })
        .where(eq(tournamentResults.id, resultId))
        .returning();
      
      if (!updatedResult) {
        throw new Error('Tournament result not found');
      }
      
      // Recalculate stats for the player after manual update
      const stats = await this.getPlayerTournamentStats(updatedResult.playerId);
      if (stats) {
        const edgeScore = TournamentAnalyzer.calculatePlayerEdgeScore(stats);
        
        // Update edge score
        await db
          .update(playerEdgeScores)
          .set({
            overallScore: edgeScore.overallScore.toString(),
            profitability: edgeScore.profitability.toString(),
            consistency: edgeScore.consistency.toString(),
            volume: edgeScore.volume.toString(),
            tournamentSkill: edgeScore.tournamentSkill.toString(),
            bankrollManagement: edgeScore.bankrollManagement.toString(),
            riskLevel: edgeScore.riskLevel.toString(),
            tier: edgeScore.tier,
            recommendation: edgeScore.recommendation,
            confidenceLevel: edgeScore.confidenceLevel.toString(),
            sampleSize: edgeScore.sampleSize,
            updatedAt: new Date(),
          })
          .where(eq(playerEdgeScores.playerId, updatedResult.playerId));
      }
      
      return updatedResult;
      
    } catch (error) {
      console.error('Error updating tournament result:', error);
      throw new Error('Failed to update tournament result');
    }
  }
  
  async getRecentTournamentResults(playerId: string, limit: number = 20) {
    try {
      const results = await db
        .select()
        .from(tournamentResults)
        .where(eq(tournamentResults.playerId, playerId))
        .orderBy(tournamentResults.sessionDate)
        .limit(limit);
      
      return results;
      
    } catch (error) {
      console.error('Error getting recent tournament results:', error);
      return [];
    }
  }
}

export const pt4AnalyzerService = new PT4AnalyzerService();