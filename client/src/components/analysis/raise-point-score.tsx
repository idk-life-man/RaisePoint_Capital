import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  TrendingUp, 
  Target, 
  Brain, 
  Shield, 
  BarChart3, 
  Clock,
  Star,
  AlertTriangle,
  CheckCircle,
  RefreshCw
} from "lucide-react";

interface RaisePointScoreProps {
  playerAnalysis: {
    overallScore: number;
    technicalSkill: number;
    mentalGame: number;
    adaptability: number;
    consistency: number;
    profitability: number;
    riskManagement: number;
    preflop: number;
    postflop: number;
    positionalAwareness: number;
    bluffingSkill: number;
    valueExtraction: number;
    confidence: number;
    sampleSize: number;
    tier: string;
    recommendation: string;
    investmentRisk: string;
    analysisDate: string;
  };
  onRefreshAnalysis?: () => void;
  isRefreshing?: boolean;
}

export default function RaisePointScore({ 
  playerAnalysis, 
  onRefreshAnalysis, 
  isRefreshing = false 
}: RaisePointScoreProps) {
  
  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-green-600";
    if (score >= 75) return "text-blue-600";
    if (score >= 65) return "text-yellow-600";
    if (score >= 50) return "text-orange-600";
    return "text-red-600";
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 85) return "bg-green-100";
    if (score >= 75) return "bg-blue-100";
    if (score >= 65) return "bg-yellow-100";
    if (score >= 50) return "bg-orange-100";
    return "bg-red-100";
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'Elite': return <Star className="w-5 h-5 text-yellow-500" />;
      case 'Professional': return <TrendingUp className="w-5 h-5 text-blue-500" />;
      case 'Skilled': return <Target className="w-5 h-5 text-green-500" />;
      case 'Recreational': return <BarChart3 className="w-5 h-5 text-gray-500" />;
      default: return <AlertTriangle className="w-5 h-5 text-red-500" />;
    }
  };

  const getRecommendationColor = (rec: string) => {
    switch (rec) {
      case 'Strong Buy': return "bg-green-100 text-green-800";
      case 'Buy': return "bg-blue-100 text-blue-800";
      case 'Hold': return "bg-yellow-100 text-yellow-800";
      case 'Caution': return "bg-orange-100 text-orange-800";
      case 'Avoid': return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low': return "bg-green-100 text-green-800";
      case 'Medium': return "bg-yellow-100 text-yellow-800";
      case 'High': return "bg-orange-100 text-orange-800";
      case 'Very High': return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getConfidenceLevel = (confidence: number) => {
    if (confidence >= 90) return "Very High";
    if (confidence >= 75) return "High";
    if (confidence >= 60) return "Medium";
    if (confidence >= 40) return "Low";
    return "Very Low";
  };

  const analysisAge = Math.floor((Date.now() - new Date(playerAnalysis.analysisDate).getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="space-y-6">
      {/* Overall Score Card */}
      <Card className="relative overflow-hidden">
        <div className={`absolute inset-0 ${getScoreBgColor(playerAnalysis.overallScore)} opacity-5`} />
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle>Raise Point Capital Score</CardTitle>
                <p className="text-sm text-gray-600">
                  Comprehensive Player Analysis
                </p>
              </div>
            </div>
            
            {onRefreshAnalysis && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRefreshAnalysis}
                disabled={isRefreshing}
                data-testid="button-refresh-analysis"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Main Score Display */}
          <div className="text-center">
            <div className={`text-6xl font-bold ${getScoreColor(playerAnalysis.overallScore)}`}>
              {playerAnalysis.overallScore}
            </div>
            <div className="text-lg text-gray-600 mt-2">
              Overall Score
            </div>
            
            {/* Tier and Recommendation */}
            <div className="flex items-center justify-center space-x-4 mt-4">
              <div className="flex items-center space-x-2">
                {getTierIcon(playerAnalysis.tier)}
                <span className="font-medium">{playerAnalysis.tier}</span>
              </div>
              
              <Badge className={getRecommendationColor(playerAnalysis.recommendation)}>
                {playerAnalysis.recommendation}
              </Badge>
              
              <Badge className={getRiskColor(playerAnalysis.investmentRisk)}>
                {playerAnalysis.investmentRisk} Risk
              </Badge>
            </div>
          </div>

          {/* Analysis Confidence */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Analysis Confidence</span>
              <span className="text-sm text-gray-600">{getConfidenceLevel(playerAnalysis.confidence)}</span>
            </div>
            <Progress value={playerAnalysis.confidence} className="h-2" />
            <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
              <span>{playerAnalysis.sampleSize.toLocaleString()} hands analyzed</span>
              <span>{analysisAge === 0 ? 'Today' : `${analysisAge} days ago`}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Core Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Brain className="w-8 h-8 text-blue-500" />
              <div>
                <p className="text-sm text-gray-600">Technical Skill</p>
                <p className={`text-2xl font-bold ${getScoreColor(playerAnalysis.technicalSkill)}`}>
                  {playerAnalysis.technicalSkill}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-green-500" />
              <div>
                <p className="text-sm text-gray-600">Mental Game</p>
                <p className={`text-2xl font-bold ${getScoreColor(playerAnalysis.mentalGame)}`}>
                  {playerAnalysis.mentalGame}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Target className="w-8 h-8 text-purple-500" />
              <div>
                <p className="text-sm text-gray-600">Adaptability</p>
                <p className={`text-2xl font-bold ${getScoreColor(playerAnalysis.adaptability)}`}>
                  {playerAnalysis.adaptability}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Clock className="w-8 h-8 text-indigo-500" />
              <div>
                <p className="text-sm text-gray-600">Consistency</p>
                <p className={`text-2xl font-bold ${getScoreColor(playerAnalysis.consistency)}`}>
                  {playerAnalysis.consistency}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <TrendingUp className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Profitability</p>
                <p className={`text-2xl font-bold ${getScoreColor(playerAnalysis.profitability)}`}>
                  {playerAnalysis.profitability}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-red-500" />
              <div>
                <p className="text-sm text-gray-600">Risk Management</p>
                <p className={`text-2xl font-bold ${getScoreColor(playerAnalysis.riskManagement)}`}>
                  {playerAnalysis.riskManagement}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-medium">Game Fundamentals</h4>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Preflop Play</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={playerAnalysis.preflop} className="w-20 h-2" />
                    <span className={`text-sm font-medium ${getScoreColor(playerAnalysis.preflop)}`}>
                      {playerAnalysis.preflop}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm">Postflop Play</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={playerAnalysis.postflop} className="w-20 h-2" />
                    <span className={`text-sm font-medium ${getScoreColor(playerAnalysis.postflop)}`}>
                      {playerAnalysis.postflop}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm">Positional Awareness</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={playerAnalysis.positionalAwareness} className="w-20 h-2" />
                    <span className={`text-sm font-medium ${getScoreColor(playerAnalysis.positionalAwareness)}`}>
                      {playerAnalysis.positionalAwareness}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium">Advanced Skills</h4>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Bluffing Skill</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={playerAnalysis.bluffingSkill} className="w-20 h-2" />
                    <span className={`text-sm font-medium ${getScoreColor(playerAnalysis.bluffingSkill)}`}>
                      {playerAnalysis.bluffingSkill}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm">Value Extraction</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={playerAnalysis.valueExtraction} className="w-20 h-2" />
                    <span className={`text-sm font-medium ${getScoreColor(playerAnalysis.valueExtraction)}`}>
                      {playerAnalysis.valueExtraction}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}