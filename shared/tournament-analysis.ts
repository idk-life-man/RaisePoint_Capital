// Tournament Analysis for Raise Point Capital
// MTT-focused analytics with PokerTracker 4 report processing

export interface TournamentResult {
  id: string;
  playerId: string;
  tournamentName: string;
  tournamentType: string;
  buyIn: number;
  rake: number;
  entries: number;
  finishPosition?: number;
  prize: number;
  profit: number;
  inTheMoney: boolean;
  finalTable: boolean;
  bubble: boolean;
  sessionDate: Date;
  duration?: number;
  handsPlayed?: number;
  vpip?: number;
  pfr?: number;
  aggressionFactor?: number;
}

export interface PlayerTournamentStats {
  totalTournaments: number;
  totalBuyIns: number;
  totalPrizes: number;
  totalProfit: number;
  roi: number; // Return on Investment %
  itmPercent: number; // In The Money %
  finalTablePercent: number;
  bubblePercent: number;
  averageFinish: number;
  averageProfitPerTournament: number;
  standardDeviation: number;
  variance: number;
  winRate: number; // Tournaments won / total tournaments
  
  // Advanced metrics
  averageVPIP?: number;
  averagePFR?: number;
  averageAggressionFactor?: number;
  
  // Volume metrics
  averageSessionDuration: number;
  totalHandsPlayed: number;
  sessionsPerMonth: number;
  
  // Bankroll management
  averageBuyInSize: number;
  largestBuyIn: number;
  riskExposure: number; // Largest buy-in as % of bankroll
}

export interface PlayerEdgeScore {
  overallScore: number; // 0-100
  profitability: number; // 0-20
  consistency: number; // 0-20  
  volume: number; // 0-15
  tournamentSkill: number; // 0-20
  bankrollManagement: number; // 0-15
  riskLevel: number; // 0-10
  
  tier: 'Elite' | 'Strong' | 'Solid' | 'Developing' | 'Recreational';
  recommendation: string;
  confidenceLevel: number; // Based on sample size
  sampleSize: number;
}

export class TournamentAnalyzer {
  
  static calculatePlayerStats(results: TournamentResult[]): PlayerTournamentStats {
    if (results.length === 0) {
      return this.getDefaultStats();
    }
    
    const totalTournaments = results.length;
    const totalBuyIns = results.reduce((sum, r) => sum + r.buyIn + r.rake, 0);
    const totalPrizes = results.reduce((sum, r) => sum + r.prize, 0);
    const totalProfit = results.reduce((sum, r) => sum + r.profit, 0);
    
    const roi = totalBuyIns > 0 ? (totalProfit / totalBuyIns) * 100 : 0;
    const itmCount = results.filter(r => r.inTheMoney).length;
    const itmPercent = (itmCount / totalTournaments) * 100;
    
    const finalTableCount = results.filter(r => r.finalTable).length;
    const finalTablePercent = (finalTableCount / totalTournaments) * 100;
    
    const bubbleCount = results.filter(r => r.bubble).length;
    const bubblePercent = (bubbleCount / totalTournaments) * 100;
    
    // Calculate average finish position (only for finished tournaments)
    const finishedResults = results.filter(r => r.finishPosition && r.finishPosition > 0);
    const averageFinish = finishedResults.length > 0 
      ? finishedResults.reduce((sum, r) => sum + r.finishPosition!, 0) / finishedResults.length 
      : 0;
    
    const averageProfitPerTournament = totalProfit / totalTournaments;
    
    // Calculate variance and standard deviation
    const profits = results.map(r => r.profit);
    const variance = this.calculateVariance(profits);
    const standardDeviation = Math.sqrt(variance);
    
    // Win rate (1st place finishes)
    const wins = results.filter(r => r.finishPosition === 1).length;
    const winRate = (wins / totalTournaments) * 100;
    
    // Advanced stats
    const vpipResults = results.filter(r => r.vpip !== undefined);
    const averageVPIP = vpipResults.length > 0 
      ? vpipResults.reduce((sum, r) => sum + r.vpip!, 0) / vpipResults.length 
      : undefined;
    
    const pfrResults = results.filter(r => r.pfr !== undefined);
    const averagePFR = pfrResults.length > 0 
      ? pfrResults.reduce((sum, r) => sum + r.pfr!, 0) / pfrResults.length 
      : undefined;
    
    const aggrResults = results.filter(r => r.aggressionFactor !== undefined);
    const averageAggressionFactor = aggrResults.length > 0 
      ? aggrResults.reduce((sum, r) => sum + r.aggressionFactor!, 0) / aggrResults.length 
      : undefined;
    
    // Volume metrics
    const durationsResults = results.filter(r => r.duration && r.duration > 0);
    const averageSessionDuration = durationsResults.length > 0
      ? durationsResults.reduce((sum, r) => sum + r.duration!, 0) / durationsResults.length
      : 0;
    
    const totalHandsPlayed = results.reduce((sum, r) => sum + (r.handsPlayed || 0), 0);
    
    // Estimate sessions per month based on date range
    const sortedResults = results.sort((a, b) => a.sessionDate.getTime() - b.sessionDate.getTime());
    const firstDate = sortedResults[0]?.sessionDate;
    const lastDate = sortedResults[sortedResults.length - 1]?.sessionDate;
    const monthsSpan = firstDate && lastDate 
      ? Math.max(1, (lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24 * 30))
      : 1;
    const sessionsPerMonth = totalTournaments / monthsSpan;
    
    // Bankroll management metrics
    const buyIns = results.map(r => r.buyIn);
    const averageBuyInSize = buyIns.reduce((sum, b) => sum + b, 0) / buyIns.length;
    const largestBuyIn = Math.max(...buyIns);
    
    // Risk exposure (would need actual bankroll data)
    const riskExposure = 0; // Placeholder - would calculate against actual bankroll
    
    return {
      totalTournaments,
      totalBuyIns,
      totalPrizes,
      totalProfit,
      roi,
      itmPercent,
      finalTablePercent,
      bubblePercent,
      averageFinish,
      averageProfitPerTournament,
      standardDeviation,
      variance,
      winRate,
      averageVPIP,
      averagePFR,
      averageAggressionFactor,
      averageSessionDuration,
      totalHandsPlayed,
      sessionsPerMonth,
      averageBuyInSize,
      largestBuyIn,
      riskExposure,
    };
  }
  
  static calculatePlayerEdgeScore(stats: PlayerTournamentStats): PlayerEdgeScore {
    // Profitability Score (0-20)
    let profitabilityScore = 0;
    if (stats.roi > 50) profitabilityScore = 20;
    else if (stats.roi > 25) profitabilityScore = 18;
    else if (stats.roi > 15) profitabilityScore = 16;
    else if (stats.roi > 10) profitabilityScore = 14;
    else if (stats.roi > 5) profitabilityScore = 12;
    else if (stats.roi > 0) profitabilityScore = 10;
    else if (stats.roi > -10) profitabilityScore = 6;
    else if (stats.roi > -25) profitabilityScore = 3;
    else profitabilityScore = 0;
    
    // Consistency Score (0-20) - Lower variance is better
    let consistencyScore = 0;
    const cvCoeff = stats.averageProfitPerTournament !== 0 
      ? Math.abs(stats.standardDeviation / stats.averageProfitPerTournament) 
      : 0;
    
    if (cvCoeff < 1) consistencyScore = 20;
    else if (cvCoeff < 2) consistencyScore = 16;
    else if (cvCoeff < 3) consistencyScore = 12;
    else if (cvCoeff < 4) consistencyScore = 8;
    else if (cvCoeff < 5) consistencyScore = 5;
    else consistencyScore = 2;
    
    // Volume Score (0-15)
    let volumeScore = 0;
    if (stats.totalTournaments > 1000) volumeScore = 15;
    else if (stats.totalTournaments > 500) volumeScore = 13;
    else if (stats.totalTournaments > 200) volumeScore = 11;
    else if (stats.totalTournaments > 100) volumeScore = 9;
    else if (stats.totalTournaments > 50) volumeScore = 7;
    else if (stats.totalTournaments > 25) volumeScore = 5;
    else volumeScore = 2;
    
    // Tournament Skill Score (0-20) - ITM% and Final Table %
    let tournamentSkillScore = 0;
    const skillMetric = (stats.itmPercent * 0.6) + (stats.finalTablePercent * 0.4);
    
    if (skillMetric > 25) tournamentSkillScore = 20;
    else if (skillMetric > 20) tournamentSkillScore = 18;
    else if (skillMetric > 17) tournamentSkillScore = 16;
    else if (skillMetric > 15) tournamentSkillScore = 14;
    else if (skillMetric > 12) tournamentSkillScore = 12;
    else if (skillMetric > 10) tournamentSkillScore = 10;
    else if (skillMetric > 8) tournamentSkillScore = 8;
    else tournamentSkillScore = 5;
    
    // Bankroll Management Score (0-15)
    let bankrollScore = 12; // Default good score if no data
    // Would implement based on actual bankroll vs buy-in ratios
    
    // Risk Level (0-10) - Higher is better (lower risk)
    let riskScore = 8; // Default moderate risk
    if (stats.bubblePercent < 5) riskScore = 10;
    else if (stats.bubblePercent < 10) riskScore = 8;
    else if (stats.bubblePercent < 15) riskScore = 6;
    else riskScore = 4;
    
    const overallScore = profitabilityScore + consistencyScore + volumeScore + 
                        tournamentSkillScore + bankrollScore + riskScore;
    
    // Determine tier
    let tier: PlayerEdgeScore['tier'];
    if (overallScore >= 85) tier = 'Elite';
    else if (overallScore >= 70) tier = 'Strong';
    else if (overallScore >= 55) tier = 'Solid';
    else if (overallScore >= 40) tier = 'Developing';
    else tier = 'Recreational';
    
    // Confidence level based on sample size
    let confidenceLevel = 0;
    if (stats.totalTournaments > 500) confidenceLevel = 95;
    else if (stats.totalTournaments > 200) confidenceLevel = 85;
    else if (stats.totalTournaments > 100) confidenceLevel = 75;
    else if (stats.totalTournaments > 50) confidenceLevel = 65;
    else confidenceLevel = 50;
    
    const recommendation = this.generateRecommendation(tier, stats);
    
    return {
      overallScore,
      profitability: profitabilityScore,
      consistency: consistencyScore,
      volume: volumeScore,
      tournamentSkill: tournamentSkillScore,
      bankrollManagement: bankrollScore,
      riskLevel: riskScore,
      tier,
      recommendation,
      confidenceLevel,
      sampleSize: stats.totalTournaments,
    };
  }
  
  private static generateRecommendation(tier: PlayerEdgeScore['tier'], stats: PlayerTournamentStats): string {
    switch (tier) {
      case 'Elite':
        return `Exceptional tournament player with ${stats.roi.toFixed(1)}% ROI and ${stats.itmPercent.toFixed(1)}% ITM rate. Ideal for high-stakes backing.`;
      case 'Strong':
        return `Strong profitable player with consistent results. Good candidate for staking arrangements.`;
      case 'Solid':
        return `Solid player showing positive trends. Suitable for smaller stakes backing with growth potential.`;
      case 'Developing':
        return `Developing player with room for improvement. Consider coaching support alongside backing.`;
      default:
        return `Recreational player. High-risk investment requiring careful stake management.`;
    }
  }
  
  private static calculateVariance(values: number[]): number {
    if (values.length === 0) return 0;
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    return squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
  }
  
  private static getDefaultStats(): PlayerTournamentStats {
    return {
      totalTournaments: 0,
      totalBuyIns: 0,
      totalPrizes: 0,
      totalProfit: 0,
      roi: 0,
      itmPercent: 0,
      finalTablePercent: 0,
      bubblePercent: 0,
      averageFinish: 0,
      averageProfitPerTournament: 0,
      standardDeviation: 0,
      variance: 0,
      winRate: 0,
      averageSessionDuration: 0,
      totalHandsPlayed: 0,
      sessionsPerMonth: 0,
      averageBuyInSize: 0,
      largestBuyIn: 0,
      riskExposure: 0,
    };
  }
}

// PokerTracker 4 Report Parser
export class PT4ReportParser {
  
  static parseCSVReport(csvContent: string): TournamentResult[] {
    const lines = csvContent.split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];
    
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const results: TournamentResult[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = this.parseCSVLine(lines[i]);
      if (values.length < headers.length) continue;
      
      try {
        const result = this.mapCSVToTournamentResult(headers, values);
        if (result) results.push(result);
      } catch (error) {
        console.warn(`Failed to parse line ${i}: ${error}`);
        continue;
      }
    }
    
    return results;
  }
  
  private static parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current.trim());
    return result;
  }
  
  private static mapCSVToTournamentResult(headers: string[], values: string[]): TournamentResult | null {
    const data: Record<string, string> = {};
    headers.forEach((header, index) => {
      data[header.toLowerCase().replace(/\s+/g, '_')] = values[index] || '';
    });
    
    // Map common PT4 field names to our structure
    const tournamentName = data['tournament_name'] || data['tournament'] || data['name'] || 'Unknown Tournament';
    const buyInValue = this.parseNumber(data['buy_in'] || data['buyin'] || data['entry_fee']) || 0;
    const rakeValue = this.parseNumber(data['rake'] || data['fee']) || 0;
    const entriesValue = this.parseInt(data['entries'] || data['field_size'] || data['players']) || 0;
    const finishPosition = this.parseInt(data['finish_position'] || data['position'] || data['place']);
    const prizeValue = this.parseNumber(data['prize'] || data['winnings']) || 0;
    const profitValue = prizeValue - buyInValue - rakeValue;
    
    const sessionDate = this.parseDate(data['date'] || data['session_date']) || new Date();
    
    if (!tournamentName || buyInValue <= 0) return null;
    
    return {
      id: `temp_${Date.now()}_${Math.random()}`, // Will be replaced with proper ID
      playerId: '', // Will be set by caller
      tournamentName,
      tournamentType: data['tournament_type'] || data['type'] || 'Regular',
      buyIn: buyInValue,
      rake: rakeValue,
      entries: entriesValue,
      finishPosition,
      prize: prizeValue,
      profit: profitValue,
      inTheMoney: prizeValue > 0,
      finalTable: finishPosition ? finishPosition <= Math.max(9, Math.ceil(entriesValue * 0.1)) : false,
      bubble: this.isBubbleFinish(finishPosition, entriesValue, prizeValue),
      sessionDate,
      duration: this.parseInt(data['duration'] || data['session_length']),
      handsPlayed: this.parseInt(data['hands_played'] || data['hands']),
      vpip: this.parseNumber(data['vpip']),
      pfr: this.parseNumber(data['pfr'] || data['pre_flop_raise']),
      aggressionFactor: this.parseNumber(data['aggression_factor'] || data['af']),
    };
  }
  
  private static parseNumber(value: string): number | undefined {
    if (!value) return undefined;
    const cleaned = value.replace(/[$,]/g, '');
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? undefined : parsed;
  }
  
  private static parseInt(value: string): number | undefined {
    if (!value) return undefined;
    const parsed = parseInt(value);
    return isNaN(parsed) ? undefined : parsed;
  }
  
  private static parseDate(value: string): Date | null {
    if (!value) return null;
    const date = new Date(value);
    return isNaN(date.getTime()) ? null : date;
  }
  
  private static isBubbleFinish(position: number | undefined, entries: number, prize: number): boolean {
    if (!position || entries <= 0) return false;
    // Typical tournament pays ~15% of field, bubble is usually just outside ITM
    const itmCutoff = Math.ceil(entries * 0.15);
    return position === itmCutoff + 1 && prize === 0;
  }
}