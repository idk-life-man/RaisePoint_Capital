import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import Sidebar from "@/components/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Plus, Calendar, DollarSign } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Contracts() {
  const { user } = useAuth();

  const { data: contracts, isLoading } = useQuery({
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
            <p className="mt-2 text-gray-600">Loading contracts...</p>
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
              <h2 className="text-2xl font-bold text-gray-900">Contracts</h2>
              <p className="text-gray-600">Manage your staking agreements</p>
            </div>
            <Button className="bg-primary text-white" data-testid="button-new-contract">
              <Plus className="w-4 h-4 mr-2" />
              New Contract
            </Button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {contracts && (contracts as any[]).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(contracts as any[]).map((contract: any, index: number) => {
                const investmentAmount = parseFloat(contract.investmentAmount);
                const profitShare = parseFloat(contract.profitShare);
                const lossLimit = parseFloat(contract.lossLimit || "0");
                const timeAgo = formatDistanceToNow(new Date(contract.signedAt), { addSuffix: true });
                const expiresAt = contract.expiresAt ? new Date(contract.expiresAt) : null;

                const getStatusColor = (status: string) => {
                  switch (status) {
                    case 'active': return 'bg-green-100 text-green-800';
                    case 'completed': return 'bg-blue-100 text-blue-800';
                    case 'terminated': return 'bg-red-100 text-red-800';
                    default: return 'bg-gray-100 text-gray-800';
                  }
                };

                return (
                  <Card key={contract.id} className="hover:shadow-lg transition-shadow" data-testid={`card-contract-${index}`}>
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center">
                            <FileText className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg" data-testid={`text-contract-title-${index}`}>
                              Contract #{contract.id.slice(-8)}
                            </CardTitle>
                          </div>
                        </div>
                        <Badge className={getStatusColor(contract.status)} data-testid={`badge-contract-status-${index}`}>
                          {contract.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Investment Details */}
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">Investment</p>
                            <div className="flex items-center space-x-2">
                              <DollarSign className="w-4 h-4 text-green-600" />
                              <p className="text-lg font-semibold text-gray-900" data-testid={`text-investment-amount-${index}`}>
                                ${investmentAmount.toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Profit Share</p>
                            <p className="text-lg font-semibold text-gray-900" data-testid={`text-profit-share-${index}`}>
                              {profitShare.toFixed(1)}%
                            </p>
                          </div>
                        </div>

                        {lossLimit > 0 && (
                          <div>
                            <p className="text-sm text-gray-600">Loss Limit</p>
                            <p className="text-lg font-semibold text-red-600" data-testid={`text-loss-limit-${index}`}>
                              ${lossLimit.toLocaleString()}
                            </p>
                          </div>
                        )}

                        {/* Duration */}
                        <div>
                          <p className="text-sm text-gray-600">Duration</p>
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-blue-600" />
                            <p className="text-sm text-gray-900" data-testid={`text-duration-${index}`}>
                              {contract.duration ? `${contract.duration} days` : 'Ongoing'}
                            </p>
                          </div>
                        </div>

                        {/* Contract Dates */}
                        <div className="text-sm text-gray-600">
                          <p>Signed {timeAgo}</p>
                          {expiresAt && (
                            <p data-testid={`text-expires-${index}`}>
                              Expires {formatDistanceToNow(expiresAt, { addSuffix: true })}
                            </p>
                          )}
                        </div>

                        {/* Terms Preview */}
                        {contract.terms && (
                          <div>
                            <p className="text-sm text-gray-600 mb-1">Terms</p>
                            <p className="text-sm text-gray-700 line-clamp-2" data-testid={`text-terms-${index}`}>
                              {contract.terms}
                            </p>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex space-x-2 pt-4">
                          <Button variant="outline" className="flex-1" data-testid={`button-view-contract-${index}`}>
                            View Details
                          </Button>
                          {contract.status === 'active' && (
                            <Button variant="outline" className="flex-1 text-red-600 border-red-200 hover:bg-red-50" data-testid={`button-terminate-contract-${index}`}>
                              Terminate
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No contracts yet</h3>
              <p className="text-gray-600 mb-6">
                Create your first staking contract to start investing in poker players.
              </p>
              <Button className="bg-primary text-white" data-testid="button-create-first-contract">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Contract
              </Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
