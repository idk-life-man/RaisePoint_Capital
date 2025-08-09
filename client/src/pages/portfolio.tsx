import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import Sidebar from "@/components/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, DollarSign, Target } from "lucide-react";

export default function Portfolio() {
  const { user } = useAuth();

  const { data: portfolioData, isLoading } = useQuery({
    queryKey: ["/api/portfolio"],
    enabled: !!user,
  });

  const { data: contracts } = useQuery({
    queryKey: ["/api/contracts"],
    enabled: !!user,
  });

  if (isLoading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading portfolio...</p>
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
              <h2 className="text-2xl font-bold text-gray-900">My Portfolio</h2>
              <p className="text-gray-600">Track your investments and performance</p>
            </div>
            <Button className="bg-primary text-white" data-testid="button-add-investment">
              Add Investment
            </Button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {/* Portfolio Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Invested</p>
                    <p className="text-2xl font-bold text-gray-900" data-testid="text-total-invested">
                      ${(portfolioData?.totalInvested || 0).toLocaleString()}
                    </p>
                  </div>
                  <DollarSign className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Current Value</p>
                    <p className="text-2xl font-bold text-gray-900" data-testid="text-current-value">
                      ${(parseFloat(portfolioData?.currentValue || '0')).toLocaleString()}
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Profit/Loss</p>
                    <p className={`text-2xl font-bold ${parseFloat(portfolioData?.totalProfit || '0') >= 0 ? 'text-green-600' : 'text-red-600'}`} data-testid="text-total-pnl">
                      {parseFloat(portfolioData?.totalProfit || '0') >= 0 ? '+' : ''}${parseFloat(portfolioData?.totalProfit || '0').toLocaleString()}
                    </p>
                  </div>
                  {parseFloat(portfolioData?.totalProfit || '0') >= 0 ? 
                    <TrendingUp className="w-8 h-8 text-green-500" /> : 
                    <TrendingDown className="w-8 h-8 text-red-500" />
                  }
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Risk Score</p>
                    <p className="text-2xl font-bold text-gray-900" data-testid="text-risk-score">
                      {parseFloat(portfolioData?.riskScore || '5').toFixed(1)}/10
                    </p>
                  </div>
                  <Target className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Active Contracts */}
          <Card>
            <CardHeader>
              <CardTitle>Active Contracts</CardTitle>
            </CardHeader>
            <CardContent>
              {contracts && (contracts as any[]).length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-4">Player</th>
                        <th className="text-left p-4">Investment</th>
                        <th className="text-left p-4">Profit Share</th>
                        <th className="text-left p-4">Status</th>
                        <th className="text-left p-4">Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(contracts as any[]).map((contract: any, index: number) => (
                        <tr key={contract.id} className="border-b hover:bg-gray-50" data-testid={`row-contract-${index}`}>
                          <td className="p-4 font-medium">Contract {index + 1}</td>
                          <td className="p-4">${parseFloat(contract.investmentAmount).toLocaleString()}</td>
                          <td className="p-4">{parseFloat(contract.profitShare).toFixed(1)}%</td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              contract.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                            }`}>
                              {contract.status}
                            </span>
                          </td>
                          <td className="p-4">{contract.duration ? `${contract.duration} days` : 'Ongoing'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No active contracts found. Start by creating your first investment contract.
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
