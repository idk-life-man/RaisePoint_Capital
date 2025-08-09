// Hand History Analysis API for Raise Point Capital
import { storage } from "./storage";
import { HandHistoryAnalyzer } from "@shared/hand-analysis";
import type { HandHistory, InsertHandHistory, InsertPlayerAnalysis } from "@shared/schema";

export class HandAnalysisService {
  
  static async processHandHistoryText(
    playerId: string,
    handText: string,
    gameType: string,
    stakes: string
  ): Promise<{ success: boolean; handsProcessed: number; errors: string[] }> {
    const errors: string[] = [];
    let handsProcessed = 0;
    
    try {
      // Split hand text into individual hands
      const handTexts = this.splitHandHistories(handText);
      
      for (const singleHandText of handTexts) {
        try {
          const parsedHand = this.parseHandHistory(singleHandText, playerId, gameType, stakes);
          if (parsedHand) {
            await storage.createHandHistory(parsedHand);
            handsProcessed++;
          } else {
            errors.push("Failed to parse hand history");
          }
        } catch (error) {
          errors.push(`Hand parsing error: ${error.message}`);
        }
      }
      
      // Trigger analysis if we processed hands
      if (handsProcessed > 0) {
        await this.triggerPlayerAnalysis(playerId);
      }
      
      return {
        success: errors.length < handsProcessed / 2, // Success if less than 50% errors
        handsProcessed,
        errors: errors.slice(0, 10) // Limit errors to first 10
      };
      
    } catch (error) {
      return {
        success: false,
        handsProcessed: 0,
        errors: [`Processing failed: ${error.message}`]
      };
    }
  }
  
  private static splitHandHistories(handText: string): string[] {
    // Split by common hand history delimiters
    const delimiters = [
      /PokerStars Hand #/g,
      /\*\*\*\*\* Hand History for Game/g,
      /Game #/g,
      /Hand #/g
    ];
    
    let hands = [handText];
    
    for (const delimiter of delimiters) {
      const newHands = [];
      for (const hand of hands) {
        const parts = hand.split(delimiter);
        if (parts.length > 1) {
          // Add delimiter back to each part (except first)
          for (let i = 1; i < parts.length; i++) {
            newHands.push(delimiter.source.replace(/\\/g, '') + parts[i]);
          }
          if (parts[0].trim()) {
            newHands.unshift(parts[0]);
          }
        } else {
          newHands.push(hand);
        }
      }
      hands = newHands;
    }
    
    return hands.filter(h => h.trim().length > 50); // Filter out very short segments
  }
  
  private static parseHandHistory(
    handText: string,
    playerId: string,
    gameType: string,
    stakes: string
  ): InsertHandHistory | null {
    try {
      // Basic parsing - in production this would be much more sophisticated
      const lines = handText.split('\n');
      
      // Extract basic information
      const timestamp = this.extractTimestamp(handText) || new Date();
      const position = this.extractPosition(handText) || 'Unknown';
      const holeCards = this.extractHoleCards(handText) || [];
      const board = this.extractBoard(handText) || [];
      const potSize = this.extractPotSize(handText) || 0;
      const winAmount = this.extractWinAmount(handText, playerId) || 0;
      const result = winAmount > 0 ? 'win' : 'loss';
      const actions = this.extractActions(handText) || [];
      
      // Calculate basic statistics
      const vpip = this.calculateVPIP(handText, playerId);
      const pfr = this.calculatePFR(handText, playerId);
      const showdown = handText.includes('*** SHOW DOWN ***');
      const allInPreflop = handText.includes('all-in') && handText.indexOf('all-in') < handText.indexOf('*** FLOP ***');
      
      return {
        playerId,
        gameType,
        stakes,
        timestamp,
        position,
        holeCards,
        actions,
        board,
        potSize,
        winAmount,
        result: result as 'win' | 'loss' | 'chop',
        showdown,
        allInPreflop,
        vpip,
        pfr,
        threebet: this.calculateThreeBet(handText, playerId),
        fourbet: this.calculateFourBet(handText, playerId),
        cbet: this.calculateCBet(handText, playerId),
        foldToThreebet: this.calculateFoldToThreeBet(handText, playerId),
        foldToCbet: this.calculateFoldToCBet(handText, playerId),
        rawHandText: handText,
      };
      
    } catch (error) {
      console.error('Hand parsing error:', error);
      return null;
    }
  }
  
  private static extractTimestamp(handText: string): Date | null {
    // Match various timestamp formats
    const patterns = [
      /(\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}:\d{2})/,
      /(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})/,
      /Date: (.+?)(?:\n|$)/i
    ];
    
    for (const pattern of patterns) {
      const match = handText.match(pattern);
      if (match) {
        const date = new Date(match[1]);
        if (!isNaN(date.getTime())) {
          return date;
        }
      }
    }
    
    return null;
  }
  
  private static extractPosition(handText: string): string {
    const positions = ['BTN', 'SB', 'BB', 'UTG', 'MP', 'CO', 'Button', 'Small Blind', 'Big Blind'];
    for (const pos of positions) {
      if (handText.includes(pos)) {
        return pos.substring(0, 3).toUpperCase();
      }
    }
    return 'Unknown';
  }
  
  private static extractHoleCards(handText: string): string[] {
    const patterns = [
      /Dealt to .+? \[([^\]]+)\]/,
      /Cards dealt to .+?: (.+?)(?:\n|$)/,
      /Hole cards: (.+?)(?:\n|$)/
    ];
    
    for (const pattern of patterns) {
      const match = handText.match(pattern);
      if (match) {
        return match[1].split(/[\s,]+/).filter(card => card.length >= 2);
      }
    }
    
    return [];
  }
  
  private static extractBoard(handText: string): string[] {
    const boardMatch = handText.match(/Board \[([^\]]+)\]/);
    if (boardMatch) {
      return boardMatch[1].split(/[\s,]+/).filter(card => card.length >= 2);
    }
    return [];
  }
  
  private static extractPotSize(handText: string): number {
    const patterns = [
      /Total pot \$?([0-9.,]+)/i,
      /Pot: \$?([0-9.,]+)/i,
      /collected \$?([0-9.,]+)/i
    ];
    
    for (const pattern of patterns) {
      const match = handText.match(pattern);
      if (match) {
        return parseFloat(match[1].replace(/,/g, ''));
      }
    }
    
    return 0;
  }
  
  private static extractWinAmount(handText: string, playerId: string): number {
    // This would need player name mapping in real implementation
    const winPattern = /collected \$?([0-9.,]+)/i;
    const match = handText.match(winPattern);
    return match ? parseFloat(match[1].replace(/,/g, '')) : 0;
  }
  
  private static extractActions(handText: string): any[] {
    // Simplified action extraction
    const actions = [];
    const lines = handText.split('\n');
    
    for (const line of lines) {
      if (line.includes('folds') || line.includes('calls') || line.includes('bets') || line.includes('raises')) {
        actions.push({
          street: this.getStreetFromLine(line),
          action: this.getActionFromLine(line),
          amount: this.getAmountFromLine(line)
        });
      }
    }
    
    return actions;
  }
  
  private static getStreetFromLine(line: string): string {
    if (line.includes('*** FLOP ***')) return 'flop';
    if (line.includes('*** TURN ***')) return 'turn';
    if (line.includes('*** RIVER ***')) return 'river';
    return 'preflop';
  }
  
  private static getActionFromLine(line: string): string {
    if (line.includes('folds')) return 'fold';
    if (line.includes('calls')) return 'call';
    if (line.includes('bets')) return 'bet';
    if (line.includes('raises')) return 'raise';
    if (line.includes('checks')) return 'check';
    return 'unknown';
  }
  
  private static getAmountFromLine(line: string): number {
    const match = line.match(/\$?([0-9.,]+)/);
    return match ? parseFloat(match[1].replace(/,/g, '')) : 0;
  }
  
  private static calculateVPIP(handText: string, playerId: string): boolean {
    // Simplified VPIP calculation
    return handText.includes('calls') || handText.includes('bets') || handText.includes('raises');
  }
  
  private static calculatePFR(handText: string, playerId: string): boolean {
    // Simplified PFR calculation
    const preflopSection = handText.split('*** FLOP ***')[0];
    return preflopSection.includes('raises') || preflopSection.includes('bets');
  }
  
  private static calculateThreeBet(handText: string, playerId: string): boolean {
    return handText.includes('raises') && (handText.match(/raises/g) || []).length >= 2;
  }
  
  private static calculateFourBet(handText: string, playerId: string): boolean {
    return handText.includes('raises') && (handText.match(/raises/g) || []).length >= 3;
  }
  
  private static calculateCBet(handText: string, playerId: string): boolean {
    const sections = handText.split('***');
    if (sections.length > 1) {
      const flopSection = sections.find(s => s.includes('FLOP'));
      return flopSection ? flopSection.includes('bets') : false;
    }
    return false;
  }
  
  private static calculateFoldToThreeBet(handText: string, playerId: string): boolean {
    return handText.includes('folds') && this.calculateThreeBet(handText, playerId);
  }
  
  private static calculateFoldToCBet(handText: string, playerId: string): boolean {
    return handText.includes('folds') && this.calculateCBet(handText, playerId);
  }
  
  static async triggerPlayerAnalysis(playerId: string): Promise<void> {
    try {
      // Get player's hand histories
      const hands = await storage.getHandHistoriesByPlayer(playerId, 10000);
      
      if (hands.length < 50) {
        console.log(`Insufficient hands for analysis: ${hands.length}`);
        return;
      }
      
      // Convert to analysis format
      const analysisHands = hands.map(h => ({
        id: h.id,
        playerId: h.playerId,
        gameType: h.gameType,
        stakes: h.stakes,
        timestamp: h.timestamp,
        position: h.position,
        holeCards: h.holeCards,
        actions: h.actions as any[],
        board: h.board || [],
        potSize: parseFloat(h.potSize.toString()),
        winAmount: parseFloat(h.winAmount.toString()),
        result: h.result as 'win' | 'loss' | 'chop',
        showdown: h.showdown,
        allInPreflop: h.allInPreflop,
        vpip: h.vpip,
        pfr: h.pfr,
        threebet: h.threebet,
        fourbet: h.fourbet,
        cbet: h.cbet,
        foldToThreebet: h.foldToThreebet,
        foldToCbet: h.foldToCbet,
      }));
      
      // Calculate metrics
      const metrics = HandHistoryAnalyzer.calculatePlayerMetrics(analysisHands);
      
      // Calculate Raise Point Capital score
      const raisePointScore = HandHistoryAnalyzer.calculateRaisePointScore(metrics, analysisHands);
      
      // Save analysis
      const analysisData: InsertPlayerAnalysis = {
        playerId,
        overallScore: raisePointScore.overallScore,
        technicalSkill: raisePointScore.technicalSkill,
        mentalGame: raisePointScore.mentalGame,
        adaptability: raisePointScore.adaptability,
        consistency: raisePointScore.consistency,
        profitability: raisePointScore.profitability,
        riskManagement: raisePointScore.riskManagement,
        preflop: raisePointScore.preflop,
        postflop: raisePointScore.postflop,
        positionalAwareness: raisePointScore.positionalAwareness,
        bluffingSkill: raisePointScore.bluffingSkill,
        valueExtraction: raisePointScore.valueExtraction,
        confidence: raisePointScore.confidence,
        sampleSize: raisePointScore.sampleSize,
        tier: raisePointScore.tier,
        recommendation: raisePointScore.recommendation,
        investmentRisk: raisePointScore.investmentRisk,
        rawMetrics: metrics,
      };
      
      // Check if analysis exists, update or create
      const existingAnalysis = await storage.getPlayerAnalysis(playerId);
      if (existingAnalysis) {
        await storage.updatePlayerAnalysis(playerId, analysisData);
      } else {
        await storage.createPlayerAnalysis(analysisData);
      }
      
      console.log(`Analysis completed for player ${playerId}: ${raisePointScore.overallScore} (${raisePointScore.tier})`);
      
    } catch (error) {
      console.error('Analysis error:', error);
    }
  }
}