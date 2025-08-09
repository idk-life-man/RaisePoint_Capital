import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Plus, FileSignature, AlertTriangle, BarChart } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ActivityFeedProps {
  recentActivity: any[];
}

export default function ActivityFeed({ recentActivity }: ActivityFeedProps) {
  if (!recentActivity || recentActivity.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>
            <Button variant="ghost" size="sm" data-testid="button-view-all-activity">
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            No recent activity
          </div>
        </CardContent>
      </Card>
    );
  }

  const getActivityIcon = (session: any) => {
    const profit = parseFloat(session.profit || "0");
    if (profit > 0) return Plus;
    if (profit < -500) return AlertTriangle;
    return BarChart;
  };

  const getActivityColor = (session: any) => {
    const profit = parseFloat(session.profit || "0");
    if (profit > 0) return "text-green-600 bg-green-50";
    if (profit < -500) return "text-red-600 bg-red-50";
    return "text-blue-600 bg-blue-50";
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Recent Activity</CardTitle>
          <Button variant="ghost" size="sm" data-testid="button-view-all-activity">
            View All <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentActivity.slice(0, 4).map((session, index) => {
            const Icon = getActivityIcon(session);
            const colorClass = getActivityColor(session);
            const profit = parseFloat(session.profit || "0");
            const playerName = session.player?.user?.fullName || session.player?.user?.username || `Player ${index + 1}`;
            const timeAgo = formatDistanceToNow(new Date(session.sessionDate), { addSuffix: true });

            return (
              <div key={session.id} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg" data-testid={`activity-item-${index}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mt-1 ${colorClass}`}>
                  <Icon className="text-sm w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900" data-testid={`text-activity-description-${index}`}>
                    <span className="font-medium">{playerName}</span> 
                    {' '}logged a session: 
                    <span className={`font-medium ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {profit >= 0 ? '+' : ''}${profit.toLocaleString()}
                    </span>
                  </p>
                  <p className="text-xs text-gray-500" data-testid={`text-activity-time-${index}`}>
                    {timeAgo}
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
