import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Search, Star, TrendingUp } from "lucide-react";
import { useState } from "react";

export default function Players() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: players, isLoading } = useQuery({
    queryKey: ["/api/players"],
  });

  const filteredPlayers = (players as any[])?.filter((player: any) => {
    const playerName = player.user?.fullName || player.user?.username || '';
    return playerName.toLowerCase().includes(searchQuery.toLowerCase());
  }) || [];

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
              <h2 className="text-2xl font-bold text-gray-900">Player Analysis</h2>
              <p className="text-gray-600">Discover and analyze poker players</p>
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
                  <Card key={player.id} className="hover:shadow-lg transition-shadow" data-testid={`card-player-${index}`}>
                    <CardHeader className="pb-4">
                      <div className="flex items-center space-x-4">
                        <Avatar className="w-16 h-16">
                          <AvatarFallback className="bg-primary text-white text-lg">
                            {playerName.split(' ').map((n: any) => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-gray-900" data-testid={`text-player-name-${index}`}>
                            {playerName}
                          </h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${i < Math.floor(rating / 2) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-gray-600" data-testid={`text-player-rating-${index}`}>
                              {rating.toFixed(1)}/10
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Game Types */}
                        <div>
                          <p className="text-sm text-gray-600 mb-2">Game Types</p>
                          <div className="flex flex-wrap gap-2">
                            {gameTypes.length > 0 ? gameTypes.map((game: string, gameIndex: number) => (
                              <Badge key={gameIndex} variant="secondary" data-testid={`badge-game-${index}-${gameIndex}`}>
                                {game}
                              </Badge>
                            )) : (
                              <Badge variant="outline">Various</Badge>
                            )}
                          </div>
                        </div>

                        {/* Performance Metrics */}
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">Hourly Rate</p>
                            <p className="text-lg font-semibold text-gray-900" data-testid={`text-hourly-rate-${index}`}>
                              ${hourlyRate.toFixed(0)}/hr
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">ROI</p>
                            <p className={`text-lg font-semibold ${overallRoi >= 0 ? 'text-green-600' : 'text-red-600'}`} data-testid={`text-roi-${index}`}>
                              {overallRoi.toFixed(1)}%
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">Total Profit</p>
                            <p className={`text-lg font-semibold ${totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`} data-testid={`text-total-profit-${index}`}>
                              {totalProfit >= 0 ? '+' : ''}${totalProfit.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Sessions</p>
                            <p className="text-lg font-semibold text-gray-900" data-testid={`text-sessions-${index}`}>
                              {player.totalSessions || 0}
                            </p>
                          </div>
                        </div>

                        {/* Stakes */}
                        {player.stakes && (
                          <div>
                            <p className="text-sm text-gray-600 mb-1">Stakes</p>
                            <p className="text-sm text-gray-900" data-testid={`text-stakes-${index}`}>
                              {player.stakes}
                            </p>
                          </div>
                        )}

                        {/* Bio */}
                        {player.bio && (
                          <div>
                            <p className="text-sm text-gray-600 mb-1">Bio</p>
                            <p className="text-sm text-gray-700 line-clamp-2" data-testid={`text-bio-${index}`}>
                              {player.bio}
                            </p>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex space-x-2 pt-4">
                          <Button className="flex-1" variant="outline" data-testid={`button-view-profile-${index}`}>
                            View Profile
                          </Button>
                          <Button className="flex-1 bg-primary text-white" data-testid={`button-create-contract-${index}`}>
                            <TrendingUp className="w-4 h-4 mr-2" />
                            Stake
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-500 mb-4">
                {searchQuery ? `No players found matching "${searchQuery}"` : "No players available"}
              </div>
              {!searchQuery && (
                <Button className="bg-primary text-white" data-testid="button-invite-first-player">
                  Invite Your First Player
                </Button>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
