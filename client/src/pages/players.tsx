import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, Star, TrendingUp, Upload, Target, BarChart3, Trophy } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";

export default function Players() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState<any>(null);
  const [analysisDialogOpen, setAnalysisDialogOpen] = useState(false);
  
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: players, isLoading } = useQuery({
    queryKey: ["/api/players"],
  });

  // Get player tournament stats for selected player
  const { data: tournamentStats, refetch: refetchStats } = useQuery({
    queryKey: ["/api/players", selectedPlayer?.id, "tournament-stats"],
    enabled: !!selectedPlayer?.id,
  });

  // Get player edge score for selected player
  const { data: edgeScore, refetch: refetchEdgeScore } = useQuery({
    queryKey: ["/api/players", selectedPlayer?.id, "edge-score"],
    enabled: !!selectedPlayer?.id,
  });

  const refreshAnalysisMutation = useMutation({
    mutationFn: async (playerId: string) => {
      const res = await apiRequest("POST", `/api/players/${playerId}/analyze`);
      return await res.json();
    },
    onSuccess: () => {
      refetchStats();
      refetchEdgeScore();
      queryClient.invalidateQueries({ queryKey: ["/api/players"] });
    },
  });

  const filteredPlayers = (players as any[])?.filter((player: any) => {
    const playerName = player.user?.fullName || player.user?.username || '';
    return playerName.toLowerCase().includes(searchQuery.toLowerCase());
  }) || [];

  const handlePlayerSelect = (player: any) => {
    setSelectedPlayer(player);
    setAnalysisDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading players...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Raise Point Capital</h2>
              <p className="text-gray-600">Advanced poker player analysis and staking platform</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search players..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                  data-testid="input-search-players"
                />
              </div>
              <Button className="bg-primary text-white" data-testid="button-invite-player">
                Invite Player
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Tabs defaultValue="players" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="players">All Players</TabsTrigger>
              <TabsTrigger value="upload">PT4 Upload</TabsTrigger>
              <TabsTrigger value="analysis">My Tournament Stats</TabsTrigger>
            </TabsList>
            
            <TabsContent value="players" className="mt-6">
              {filteredPlayers.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredPlayers.map((player: any, index: number) => {
                    const playerName = player.user?.fullName || player.user?.username || `Player ${index + 1}`;
                    const gameTypes = Array.isArray(player.gameTypes) ? player.gameTypes : [];
                    const rating = parseFloat(player.rating || "0");
                    const hourlyRate = parseFloat(player.hourlyRate || "0");
                    const overallRoi = parseFloat(player.overallRoi || "0");
                    const totalProfit = parseFloat(player.totalProfit || "0");

                    return (
                      <Card key={player.id || index} className="hover:shadow-lg transition-shadow cursor-pointer">
                        <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                          <Avatar className="h-12 w-12">
                            <AvatarFallback>{playerName.substring(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div className="ml-4 flex-1">
                            <h3 className="text-lg font-semibold">{playerName}</h3>
                            <div className="flex items-center space-x-1">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${
                                    i < Math.floor(rating) ? "text-yellow-400 fill-current" : "text-gray-300"
                                  }`}
                                />
                              ))}
                              <span className="text-sm text-gray-600 ml-2">({rating.toFixed(1)})</span>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Game Types:</span>
                              <div className="flex flex-wrap gap-1">
                                {gameTypes.length > 0 ? (
                                  gameTypes.slice(0, 2).map((type: string, i: number) => (
                                    <Badge key={i} variant="secondary" className="text-xs">
                                      {type}
                                    </Badge>
                                  ))
                                ) : (
                                  <Badge variant="secondary" className="text-xs">
                                    NL Hold'em
                                  </Badge>
                                )}
                              </div>
                            </div>

                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Hourly Rate:</span>
                              <span className="text-sm font-medium">${hourlyRate.toFixed(2)}/hr</span>
                            </div>

                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">ROI:</span>
                              <span className={`text-sm font-medium ${overallRoi >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {overallRoi.toFixed(1)}%
                              </span>
                            </div>

                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Total Profit:</span>
                              <span className={`text-sm font-medium ${totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                ${totalProfit.toFixed(2)}
                              </span>
                            </div>

                            <div className="pt-2 flex space-x-2">
                              <Button 
                                size="sm" 
                                className="flex-1 bg-primary text-white"
                                data-testid={`button-stake-${player.id}`}
                              >
                                <TrendingUp className="w-4 h-4 mr-2" />
                                Stake Player
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="flex-1"
                                onClick={() => handlePlayerSelect(player)}
                                data-testid={`button-view-analysis-${player.id}`}
                              >
                                <BarChart3 className="w-4 h-4 mr-2" />
                                Analysis
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64">
                  <div className="text-gray-400 mb-4">
                    <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">
                    {searchQuery ? "No players found" : "No players available"}
                  </h3>
                  <p className="text-gray-500 text-center">
                    {searchQuery 
                      ? `No players match "${searchQuery}". Try adjusting your search.`
                      : "Players will appear here once they're added to the platform."
                    }
                  </p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="upload" className="mt-6">
              <div className="text-center py-8">
                <Trophy className="w-16 h-16 text-primary/30 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  Upload PokerTracker 4 Tournament Report
                </h3>
                <p className="text-gray-600 mb-6">
                  Upload your PT4 tournament CSV report to analyze your MTT performance and calculate your edge score.
                </p>
                <Link href="/pt4-upload">
                  <Button className="bg-primary text-white">
                    <Upload className="w-4 h-4 mr-2" />
                    Go to PT4 Upload
                  </Button>
                </Link>
              </div>
            </TabsContent>
            
            <TabsContent value="analysis" className="mt-6">
              {user?.role === 'player' ? (
                <div className="text-center py-8">
                  <Trophy className="w-16 h-16 text-primary/30 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">
                    My Tournament Statistics
                  </h3>
                  <p className="text-gray-600 mb-6">
                    View your MTT performance metrics and player edge score after uploading PT4 reports.
                  </p>
                  <div className="flex gap-3 justify-center">
                    <Link href="/pt4-upload">
                      <Button className="bg-primary text-white">
                        <Upload className="w-4 h-4 mr-2" />
                        Upload PT4 Report
                      </Button>
                    </Link>
                    <Button 
                      variant="outline"
                      onClick={() => user && refreshAnalysisMutation.mutate(user.id)}
                      disabled={refreshAnalysisMutation.isPending}
                    >
                      <BarChart3 className="w-4 h-4 mr-2" />
                      Refresh Analysis
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">Player Analysis</h3>
                  <p className="text-gray-600">
                    Create a player profile to access advanced tournament analysis features
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </main>
        
        {/* Player Tournament Stats Dialog */}
        <Dialog open={analysisDialogOpen} onOpenChange={setAnalysisDialogOpen}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                {selectedPlayer ? `${selectedPlayer.user?.fullName || selectedPlayer.user?.username} - Tournament Analytics` : 'Player Analytics'}
              </DialogTitle>
            </DialogHeader>
            
            {selectedPlayer && (tournamentStats || edgeScore) && (
              <div className="space-y-6">
                {/* Edge Score Display */}
                {edgeScore && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="h-4 w-4" />
                        Player Edge Score
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <div className="text-3xl font-bold">
                            {parseFloat(edgeScore.overallScore).toFixed(0)}/100
                          </div>
                          <Badge variant="secondary">
                            {edgeScore.tier}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-muted-foreground">Confidence</div>
                          <div className="font-semibold">
                            {parseFloat(edgeScore.confidenceLevel).toFixed(0)}%
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid gap-2 md:grid-cols-2">
                        <div className="flex justify-between">
                          <span className="text-sm">Profitability</span>
                          <span className="font-medium">
                            {parseFloat(edgeScore.profitability).toFixed(0)}/20
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Consistency</span>
                          <span className="font-medium">
                            {parseFloat(edgeScore.consistency).toFixed(0)}/20
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Tournament Skill</span>
                          <span className="font-medium">
                            {parseFloat(edgeScore.tournamentSkill).toFixed(0)}/20
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Volume</span>
                          <span className="font-medium">
                            {parseFloat(edgeScore.volume).toFixed(0)}/15
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Tournament Stats Display */}
                {tournamentStats && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-4 w-4" />
                        Tournament Statistics
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <div className="text-lg font-bold">
                            ${tournamentStats.totalProfit?.toFixed(0) || '0'}
                          </div>
                          <div className="text-sm text-muted-foreground">Total Profit</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold">
                            {tournamentStats.itmPercent?.toFixed(1) || '0.0'}%
                          </div>
                          <div className="text-sm text-muted-foreground">ITM%</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold">
                            {tournamentStats.roi?.toFixed(1) || '0.0'}%
                          </div>
                          <div className="text-sm text-muted-foreground">ROI</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold">
                            {tournamentStats.finalTablePercent?.toFixed(1) || '0.0'}%
                          </div>
                          <div className="text-sm text-muted-foreground">Final Table%</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
            
            {selectedPlayer && !tournamentStats && !edgeScore && (
              <div className="text-center py-8">
                <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">No Tournament Data Available</h3>
                <p className="text-gray-600 mb-4">
                  This player hasn't uploaded PT4 tournament reports yet
                </p>
                <Button 
                  onClick={() => refreshAnalysisMutation.mutate(selectedPlayer.id)}
                  disabled={refreshAnalysisMutation.isPending}
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Refresh Analysis
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}