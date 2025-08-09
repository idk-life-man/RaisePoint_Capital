import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Bell, Plus, ArrowRight } from "lucide-react";
import Sidebar from "@/components/sidebar";
import PortfolioCards from "@/components/dashboard/portfolio-cards";
import PerformanceChart from "@/components/dashboard/performance-chart";
import PlayerChart from "@/components/dashboard/player-chart";
import TopPerformers from "@/components/dashboard/top-performers";
import ActivityFeed from "@/components/dashboard/activity-feed";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    enabled: !!user,
  });

  if (isLoading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navigation Bar */}
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Investment Dashboard</h2>
              <p className="text-gray-600" data-testid="text-last-updated">
                Last updated: {new Date().toLocaleString()}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <button className="relative p-2 text-gray-400 hover:text-gray-600" data-testid="button-notifications">
                <Bell className="w-6 h-6" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center" data-testid="badge-notification-count">
                  {dashboardData?.unreadMessages || 0}
                </span>
              </button>
              
              {/* Quick Actions */}
              <Button className="bg-primary text-white hover:bg-blue-700" data-testid="button-new-stake">
                <Plus className="w-4 h-4 mr-2" />
                New Stake
              </Button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {/* Portfolio Overview Cards */}
          <div className="mb-8">
            <PortfolioCards portfolioData={dashboardData || {}} />
          </div>

          {/* Charts and Analytics Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <PerformanceChart data={dashboardData || {}} />
            <PlayerChart players={dashboardData?.topPlayers || []} />
          </div>

          {/* Recent Activity and Top Players */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TopPerformers players={dashboardData?.topPlayers || []} />
            <ActivityFeed recentActivity={dashboardData?.recentActivity || []} />
          </div>

          {/* Risk Management Alert (conditional) */}
          {dashboardData?.portfolio?.portfolio?.riskScore && parseFloat(dashboardData.portfolio.portfolio.riskScore) > 7 && (
            <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4" data-testid="alert-risk-management">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-yellow-500 bg-opacity-20 rounded-full flex items-center justify-center mt-0.5">
                  <Bell className="w-4 h-4 text-yellow-600" />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-yellow-800">Portfolio Risk Alert</h4>
                  <p className="text-sm text-yellow-700 mt-1">
                    Your portfolio concentration in high-stakes players exceeds recommended limits. 
                    Consider diversifying across different stake levels.
                  </p>
                  <Button variant="ghost" size="sm" className="mt-2 text-yellow-800 hover:text-yellow-900" data-testid="button-view-risk-analysis">
                    View Risk Analysis <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
