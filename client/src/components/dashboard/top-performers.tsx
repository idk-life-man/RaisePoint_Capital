import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ExternalLink } from "lucide-react";

interface TopPerformersProps {
  players: any[];
}

export default function TopPerformers({ players }: TopPerformersProps) {
  if (!players || players.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Top Performers This Month</CardTitle>
            <Button variant="ghost" size="sm" data-testid="button-view-player-rankings">
              Full Rankings <ExternalLink className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            No player data available
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Top Performers This Month</CardTitle>
          <Button variant="ghost" size="sm" data-testid="button-view-player-rankings">
            Full Rankings <ExternalLink className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {players.slice(0, 3).map((player, index) => {
            // Get user name from the relationship or fallback to player data
            const userName = player.user?.fullName || player.user?.username || `Player ${index + 1}`;
            const gameTypes = Array.isArray(player.gameTypes) ? player.gameTypes.join(', ') : 'Various';
            const monthlyProfit = parseFloat(player.totalProfit || "0");
            const roi = parseFloat(player.overallRoi || "0");

            return (
              <div key={player.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg" data-testid={`card-player-${index}`}>
                <div className="flex items-center space-x-3">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-primary text-white">
                      {userName.split(' ').map((n: any) => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-gray-900" data-testid={`text-player-name-${index}`}>
                      {userName}
                    </p>
                    <p className="text-sm text-gray-500" data-testid={`text-player-games-${index}`}>
                      {gameTypes}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${monthlyProfit >= 0 ? 'text-green-600' : 'text-red-600'}`} data-testid={`text-player-profit-${index}`}>
                    {monthlyProfit >= 0 ? '+' : ''}${monthlyProfit.toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-500" data-testid={`text-player-roi-${index}`}>
                    ROI: {roi.toFixed(1)}%
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
