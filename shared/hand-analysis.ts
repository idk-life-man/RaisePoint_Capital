// Advanced Hand History Analysis System for Raise Point Capital
// Sophisticated poker analysis algorithms for player scoring

export interface HandHistory {
  id: string;
  playerId: string;
  gameType: string;
  stakes: string;
  timestamp: Date;
  position: string;
  holeCards: string[];
  actions: HandAction[];
  board: string[];
  potSize: number;
  winAmount: number;
  result: 'win' | 'loss' | 'chop';
  showdown: boolean;
  allInPreflop: boolean;
  vpip: boolean;
  pfr: boolean;
  threebet: boolean;
  fourbet: boolean;
  cbet: boolean;
  foldToThreebet: boolean;
  foldToCbet: boolean;
}

export interface HandAction {
  street: 'preflop' | 'flop' | 'turn' | 'river';
  action: 'fold' | 'check' | 'call' | 'bet' | 'raise' | 'all-in';
  amount: number;
  position: string;
  facingAction: boolean;
  aggressiveAction: boolean;
}

export interface PlayerMetrics {
  // Basic Stats
  handsPlayed: number;
  vpip: number; // Voluntarily Put $ In Pot
  pfr: number; // Pre-Flop Raise
  af: number; // Aggression Factor
  wtsd: number; // Went To ShowDown
  wmsd: number; // Won Money at ShowDown
  
  // Positional Play
  positionalVpip: Record<string, number>;
  positionalPfr: Record<string, number>;
  positionalAggression: Record<string, number>;
  
  // Advanced Metrics
  threebetFreq: number;
  fourbetFreq: number;
  cbetFreq: number;
  foldToThreebet: number;
  foldToCbet: number;
  stealAttempt: number;
  foldToSteal: number;
  
  // Bluffing & Value Betting
  bluffFrequency: number;
  valueToBluffRatio: number;
  riverAggression: number;
  
  // Tilt & Mental Game
  tiltIndicator: number;
  sessionLength: number;
  winrateBySession: number[];
  
  // Tournament Specific (if applicable)
  icmAwareness?: number;
  bubblePlay?: number;
  finalTableSkill?: number;
}

export interface RaisePointScore {
  overallScore: number; // 0-100
  technicalSkill: number; // 0-100
  mentalGame: number; // 0-100
  adaptability: number; // 0-100
  consistency: number; // 0-100
  profitability: number; // 0-100
  riskManagement: number; // 0-100
  
  // Detailed breakdowns
  preflop: number;
  postflop: number;
  positionalAwareness: number;
  bluffingSkill: number;
  valueExtraction: number;
  
  // Confidence intervals
  confidence: number; // 0-100, based on sample size
  sampleSize: number;
  
  // Tier classification
  tier: 'Elite' | 'Professional' | 'Skilled' | 'Recreational' | 'Beginner';
  
  // Investment recommendation
  recommendation: 'Strong Buy' | 'Buy' | 'Hold' | 'Caution' | 'Avoid';
  investmentRisk: 'Low' | 'Medium' | 'High' | 'Very High';
}

export class HandHistoryAnalyzer {
  
  static parseHandHistory(handText: string): HandHistory | null {
    // Advanced hand history parsing for multiple poker sites
    try {
      // This would parse PokerStars, 888, PartyPoker, etc. formats
      // Implementation would be site-specific
      return null; // Placeholder
    } catch (error) {
      console.error('Hand parsing error:', error);
      return null;
    }
  }
  
  static calculatePlayerMetrics(hands: HandHistory[]): PlayerMetrics {
    if (hands.length === 0) {
      throw new Error('No hands provided for analysis');
    }
    
    const totalHands = hands.length;
    
    // VPIP calculation
    const vpipHands = hands.filter(h => h.vpip).length;
    const vpip = (vpipHands / totalHands) * 100;
    
    // PFR calculation
    const pfrHands = hands.filter(h => h.pfr).length;
    const pfr = (pfrHands / totalHands) * 100;
    
    // Aggression Factor
    const aggressiveActions = hands.reduce((count, hand) => {
      return count + hand.actions.filter(a => a.aggressiveAction).length;
    }, 0);
    const passiveActions = hands.reduce((count, hand) => {
      return count + hand.actions.filter(a => !a.aggressiveAction && a.action !== 'fold').length;
    }, 0);
    const af = passiveActions > 0 ? aggressiveActions / passiveActions : aggressiveActions;
    
    // WTSD & WMSD
    const showdownHands = hands.filter(h => h.showdown);
    const wtsd = (showdownHands.length / totalHands) * 100;
    const wmsd = showdownHands.length > 0 ? 
      (showdownHands.filter(h => h.result === 'win').length / showdownHands.length) * 100 : 0;
    
    // 3-bet frequency
    const threebetHands = hands.filter(h => h.threebet).length;
    const threebetFreq = (threebetHands / totalHands) * 100;
    
    // C-bet frequency
    const cbetOpportunities = hands.filter(h => h.pfr && h.actions.some(a => a.street === 'flop'));
    const cbetFreq = cbetOpportunities.length > 0 ? 
      (hands.filter(h => h.cbet).length / cbetOpportunities.length) * 100 : 0;
    
    // Positional analysis
    const positions = ['UTG', 'MP', 'CO', 'BTN', 'SB', 'BB'];
    const positionalVpip: Record<string, number> = {};
    const positionalPfr: Record<string, number> = {};
    
    positions.forEach(pos => {
      const posHands = hands.filter(h => h.position === pos);
      if (posHands.length > 0) {
        positionalVpip[pos] = (posHands.filter(h => h.vpip).length / posHands.length) * 100;
        positionalPfr[pos] = (posHands.filter(h => h.pfr).length / posHands.length) * 100;
      }
    });
    
    return {
      handsPlayed: totalHands,
      vpip,
      pfr,
      af,
      wtsd,
      wmsd,
      positionalVpip,
      positionalPfr,
      positionalAggression: {}, // Would calculate street-by-street
      threebetFreq,
      fourbetFreq: 0, // Calculate from hand actions
      cbetFreq,
      foldToThreebet: 0, // Calculate from facing 3-bets
      foldToCbet: 0, // Calculate from facing c-bets
      stealAttempt: 0, // Calculate steal attempts from CO/BTN/SB
      foldToSteal: 0, // Calculate folds to steal attempts
      bluffFrequency: 0, // Advanced calculation needed
      valueToBluffRatio: 0, // Advanced calculation needed
      riverAggression: 0, // River betting frequency
      tiltIndicator: 0, // Calculate from session patterns
      sessionLength: 0, // Average session length
      winrateBySession: [], // Session-by-session results
    };
  }
  
  static calculateRaisePointScore(metrics: PlayerMetrics, hands: HandHistory[]): RaisePointScore {
    // Sophisticated scoring algorithm for Raise Point Capital
    
    // Technical Skill (0-100)
    const technicalSkill = this.calculateTechnicalSkill(metrics);
    
    // Mental Game (0-100)
    const mentalGame = this.calculateMentalGame(metrics, hands);
    
    // Adaptability (0-100)
    const adaptability = this.calculateAdaptability(metrics, hands);
    
    // Consistency (0-100)
    const consistency = this.calculateConsistency(metrics, hands);
    
    // Profitability (0-100)
    const profitability = this.calculateProfitability(hands);
    
    // Risk Management (0-100)
    const riskManagement = this.calculateRiskManagement(metrics, hands);
    
    // Overall score weighted average
    const overallScore = (
      technicalSkill * 0.25 +
      mentalGame * 0.20 +
      adaptability * 0.15 +
      consistency * 0.15 +
      profitability * 0.15 +
      riskManagement * 0.10
    );
    
    // Determine tier
    const tier = this.determineTier(overallScore);
    
    // Investment recommendation
    const recommendation = this.getInvestmentRecommendation(overallScore, consistency, riskManagement);
    
    return {
      overallScore: Math.round(overallScore),
      technicalSkill: Math.round(technicalSkill),
      mentalGame: Math.round(mentalGame),
      adaptability: Math.round(adaptability),
      consistency: Math.round(consistency),
      profitability: Math.round(profitability),
      riskManagement: Math.round(riskManagement),
      preflop: this.calculatePreflopScore(metrics),
      postflop: this.calculatePostflopScore(metrics),
      positionalAwareness: this.calculatePositionalScore(metrics),
      bluffingSkill: this.calculateBluffingScore(metrics),
      valueExtraction: this.calculateValueScore(metrics),
      confidence: this.calculateConfidence(hands.length),
      sampleSize: hands.length,
      tier,
      recommendation,
      investmentRisk: this.calculateInvestmentRisk(overallScore, consistency)
    };
  }
  
  private static calculateTechnicalSkill(metrics: PlayerMetrics): number {
    // Advanced technical skill calculation
    const vpipScore = this.scoreVPIP(metrics.vpip);
    const pfrScore = this.scorePFR(metrics.pfr);
    const aggressionScore = this.scoreAggression(metrics.af);
    const cbetScore = this.scoreCbet(metrics.cbetFreq);
    
    return (vpipScore + pfrScore + aggressionScore + cbetScore) / 4;
  }
  
  private static calculateMentalGame(metrics: PlayerMetrics, hands: HandHistory[]): number {
    // Calculate tilt resistance, emotional control, discipline
    const tiltResistance = Math.max(0, 100 - metrics.tiltIndicator * 10);
    const sessionControl = this.calculateSessionControl(hands);
    const discipline = this.calculateDiscipline(metrics);
    
    return (tiltResistance + sessionControl + discipline) / 3;
  }
  
  private static calculateAdaptability(metrics: PlayerMetrics, hands: HandHistory[]): number {
    // Measure ability to adapt to different opponents and situations
    return 75; // Placeholder - would analyze variance in play style
  }
  
  private static calculateConsistency(metrics: PlayerMetrics, hands: HandHistory[]): number {
    // Measure consistency across sessions and time periods
    const sessionVariance = this.calculateSessionVariance(hands);
    return Math.max(0, 100 - sessionVariance);
  }
  
  private static calculateProfitability(hands: HandHistory[]): number {
    // Calculate long-term profitability metrics
    const totalWon = hands.reduce((sum, hand) => sum + hand.winAmount, 0);
    const totalPot = hands.reduce((sum, hand) => sum + hand.potSize, 0);
    
    if (totalPot === 0) return 50;
    
    const winrate = (totalWon / totalPot) * 100;
    return Math.min(100, Math.max(0, 50 + winrate * 2));
  }
  
  private static calculateRiskManagement(metrics: PlayerMetrics, hands: HandHistory[]): number {
    // Assess bankroll management and risk tolerance
    const allInFreq = hands.filter(h => h.allInPreflop).length / hands.length;
    const riskScore = Math.max(0, 100 - allInFreq * 500);
    
    return Math.min(100, riskScore);
  }
  
  private static scoreVPIP(vpip: number): number {
    // Optimal VPIP range depends on game type, assuming 6-max
    if (vpip >= 20 && vpip <= 28) return 100;
    if (vpip >= 15 && vpip <= 35) return 80;
    if (vpip >= 10 && vpip <= 40) return 60;
    return Math.max(0, 100 - Math.abs(vpip - 24) * 3);
  }
  
  private static scorePFR(pfr: number): number {
    // Optimal PFR range
    if (pfr >= 16 && pfr <= 24) return 100;
    if (pfr >= 12 && pfr <= 28) return 80;
    return Math.max(0, 100 - Math.abs(pfr - 20) * 4);
  }
  
  private static scoreAggression(af: number): number {
    // Optimal aggression factor
    if (af >= 2.5 && af <= 4.0) return 100;
    if (af >= 2.0 && af <= 5.0) return 80;
    return Math.max(0, 100 - Math.abs(af - 3.0) * 20);
  }
  
  private static scoreCbet(cbet: number): number {
    // Optimal c-bet frequency
    if (cbet >= 60 && cbet <= 75) return 100;
    if (cbet >= 50 && cbet <= 85) return 80;
    return Math.max(0, 100 - Math.abs(cbet - 67) * 2);
  }
  
  private static calculatePreflopScore(metrics: PlayerMetrics): number {
    return (this.scoreVPIP(metrics.vpip) + this.scorePFR(metrics.pfr)) / 2;
  }
  
  private static calculatePostflopScore(metrics: PlayerMetrics): number {
    return (this.scoreAggression(metrics.af) + this.scoreCbet(metrics.cbetFreq)) / 2;
  }
  
  private static calculatePositionalScore(metrics: PlayerMetrics): number {
    // Analyze positional awareness
    const positions = ['UTG', 'MP', 'CO', 'BTN'];
    let score = 0;
    
    for (let i = 0; i < positions.length - 1; i++) {
      const pos1 = positions[i];
      const pos2 = positions[i + 1];
      
      if (metrics.positionalVpip[pos1] && metrics.positionalVpip[pos2]) {
        // Later position should have higher VPIP
        if (metrics.positionalVpip[pos2] > metrics.positionalVpip[pos1]) {
          score += 25;
        }
      }
    }
    
    return Math.min(100, score);
  }
  
  private static calculateBluffingScore(metrics: PlayerMetrics): number {
    // Placeholder for advanced bluffing analysis
    return 75;
  }
  
  private static calculateValueScore(metrics: PlayerMetrics): number {
    // Analyze value betting efficiency
    return Math.min(100, metrics.wmsd * 1.2);
  }
  
  private static calculateSessionControl(hands: HandHistory[]): number {
    // Analyze session management
    return 75; // Placeholder
  }
  
  private static calculateDiscipline(metrics: PlayerMetrics): number {
    // Measure playing discipline
    const vpipDiscipline = this.scoreVPIP(metrics.vpip);
    const foldDiscipline = Math.min(100, metrics.foldToThreebet * 2);
    
    return (vpipDiscipline + foldDiscipline) / 2;
  }
  
  private static calculateSessionVariance(hands: HandHistory[]): number {
    // Calculate session-to-session variance
    return 25; // Placeholder - would analyze actual variance
  }
  
  private static calculateConfidence(sampleSize: number): number {
    // Statistical confidence based on sample size
    if (sampleSize >= 10000) return 95;
    if (sampleSize >= 5000) return 85;
    if (sampleSize >= 1000) return 70;
    if (sampleSize >= 500) return 50;
    return Math.max(20, sampleSize / 25);
  }
  
  private static determineTier(score: number): RaisePointScore['tier'] {
    if (score >= 85) return 'Elite';
    if (score >= 75) return 'Professional';
    if (score >= 65) return 'Skilled';
    if (score >= 50) return 'Recreational';
    return 'Beginner';
  }
  
  private static getInvestmentRecommendation(
    score: number, 
    consistency: number, 
    riskManagement: number
  ): RaisePointScore['recommendation'] {
    const composite = (score + consistency + riskManagement) / 3;
    
    if (composite >= 80) return 'Strong Buy';
    if (composite >= 70) return 'Buy';
    if (composite >= 60) return 'Hold';
    if (composite >= 45) return 'Caution';
    return 'Avoid';
  }
  
  private static calculateInvestmentRisk(
    score: number, 
    consistency: number
  ): RaisePointScore['investmentRisk'] {
    const riskScore = (score + consistency) / 2;
    
    if (riskScore >= 80) return 'Low';
    if (riskScore >= 65) return 'Medium';
    if (riskScore >= 50) return 'High';
    return 'Very High';
  }
}