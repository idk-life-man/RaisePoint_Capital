import { Card, CardContent } from "@/components/ui/card";
import { Wallet, TrendingUp, Handshake, DollarSign } from "lucide-react";

interface PortfolioCardsProps {
  portfolioData: {
    portfolio?: {
      currentValue: string;
      monthlyRoi: string;
      totalProfit: string;
    };
    activeStakes: number;
    uniquePlayers: number;
    totalInvested: number;
  };
}

export default function PortfolioCards({ portfolioData }: PortfolioCardsProps) {
  const currentValue = parseFloat(portfolioData.portfolio?.currentValue || "0");
  const monthlyRoi = parseFloat(portfolioData.portfolio?.monthlyRoi || "0");
  const totalProfit = parseFloat(portfolioData.portfolio?.totalProfit || "0");

  const portfolioChange = totalProfit > 0 ? "+12.5%" : "0%";
  const roiTrend = monthlyRoi > 8 ? "+2.1%" : "0%";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Total Portfolio Value */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Portfolio</p>
              <p className="text-3xl font-bold text-gray-900" data-testid="text-portfolio-total">
                ${currentValue.toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center">
              <Wallet className="text-primary text-xl w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <span className="text-green-600 text-sm font-medium" data-testid="text-portfolio-change">
              {portfolioChange}
            </span>
            <span className="text-gray-500 text-sm ml-2">vs last month</span>
          </div>
        </CardContent>
      </Card>

      {/* Monthly ROI */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Monthly ROI</p>
              <p className="text-3xl font-bold text-gray-900" data-testid="text-monthly-roi">
                {monthlyRoi.toFixed(1)}%
              </p>
            </div>
            <div className="w-12 h-12 bg-green-500 bg-opacity-10 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-green-500 text-xl w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <span className="text-green-600 text-sm font-medium" data-testid="text-roi-trend">
              {roiTrend}
            </span>
            <span className="text-gray-500 text-sm ml-2">vs target</span>
          </div>
        </CardContent>
      </Card>

      {/* Active Stakes */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Stakes</p>
              <p className="text-3xl font-bold text-gray-900" data-testid="text-active-stakes">
                {portfolioData.activeStakes}
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-500 bg-opacity-10 rounded-lg flex items-center justify-center">
              <Handshake className="text-yellow-600 text-xl w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <span className="text-gray-600 text-sm">Across</span>
            <span className="text-gray-900 text-sm font-medium ml-1" data-testid="text-unique-players">
              {portfolioData.uniquePlayers} players
            </span>
          </div>
        </CardContent>
      </Card>

      {/* This Month P&L */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">This Month P&L</p>
              <p className={`text-3xl font-bold ${totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`} data-testid="text-monthly-pnl">
                {totalProfit >= 0 ? '+' : ''}${totalProfit.toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-500 bg-opacity-10 rounded-lg flex items-center justify-center">
              <DollarSign className="text-green-500 text-xl w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <span className="text-gray-600 text-sm">From</span>
            <span className="text-gray-900 text-sm font-medium ml-1" data-testid="text-session-count">
              - sessions
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
