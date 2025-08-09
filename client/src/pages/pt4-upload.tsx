import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Upload, FileText, TrendingUp, Trophy, Target, BarChart3, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function PT4UploadPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.name.toLowerCase().endsWith('.csv')) {
        setFile(selectedFile);
      } else {
        toast({
          title: "Invalid file type",
          description: "Please select a CSV file from PokerTracker 4",
          variant: "destructive",
        });
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/pt4-reports/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Upload failed');
      }

      setAnalysisResult(result);
      toast({
        title: "PT4 Report Analyzed",
        description: `Successfully processed ${result.newResultsCount} tournament results`,
      });

    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Failed to process PT4 report",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Elite': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'Strong': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'Solid': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'Developing': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          PokerTracker 4 Tournament Analysis
        </h1>
        <p className="text-muted-foreground">
          Upload your PT4 tournament CSV report to generate comprehensive MTT analytics and player edge scores
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload PT4 Report
            </CardTitle>
            <CardDescription>
              Export your tournament results as CSV from PokerTracker 4
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="pt4-file">Select PT4 CSV File</Label>
              <Input
                id="pt4-file"
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="mt-1"
                data-testid="input-pt4-file"
              />
            </div>
            
            {file && (
              <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{file.name}</span>
                <span className="text-xs text-muted-foreground">
                  ({(file.size / 1024).toFixed(1)} KB)
                </span>
              </div>
            )}

            <Button 
              onClick={handleUpload}
              disabled={!file || uploading}
              className="w-full"
              data-testid="button-upload"
            >
              {uploading ? "Processing..." : "Analyze PT4 Report"}
            </Button>

            {uploading && (
              <div className="space-y-2">
                <Progress value={75} className="w-full" />
                <p className="text-sm text-muted-foreground text-center">
                  Analyzing tournament data and calculating edge scores...
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>How to Export from PT4</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm text-muted-foreground space-y-2">
              <p><strong>1.</strong> Open PokerTracker 4</p>
              <p><strong>2.</strong> Go to Reports → Tournament Summary</p>
              <p><strong>3.</strong> Select your tournament filters</p>
              <p><strong>4.</strong> Click "Export" and choose CSV format</p>
              <p><strong>5.</strong> Save the file and upload it here</p>
            </div>
            
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Ensure your export includes tournament names, buy-ins, finish positions, and prizes for accurate analysis.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>

      {/* Analysis Results */}
      {analysisResult && (
        <div className="mt-8 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Analysis Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {analysisResult.newResultsCount}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    New Tournaments
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {analysisResult.totalResultsCount}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Total Tournaments
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {analysisResult.stats?.roi?.toFixed(1)}%
                  </div>
                  <div className="text-sm text-muted-foreground">
                    ROI
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {analysisResult.edgeScore && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Player Edge Score
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-3xl font-bold">
                      {analysisResult.edgeScore.overallScore.toFixed(0)}/100
                    </div>
                    <Badge className={getTierColor(analysisResult.edgeScore.tier)}>
                      {analysisResult.edgeScore.tier}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-muted-foreground">Confidence</div>
                    <div className="font-semibold">
                      {analysisResult.edgeScore.confidenceLevel.toFixed(0)}%
                    </div>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Profitability</span>
                    <span className="font-medium">
                      {analysisResult.edgeScore.profitability.toFixed(0)}/20
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-sm">Consistency</span>
                    <span className="font-medium">
                      {analysisResult.edgeScore.consistency.toFixed(0)}/20
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-sm">Tournament Skill</span>
                    <span className="font-medium">
                      {analysisResult.edgeScore.tournamentSkill.toFixed(0)}/20
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-sm">Volume</span>
                    <span className="font-medium">
                      {analysisResult.edgeScore.volume.toFixed(0)}/15
                    </span>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-muted rounded-md">
                  <p className="text-sm text-muted-foreground">
                    <strong>Recommendation:</strong> {analysisResult.edgeScore.recommendation}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {analysisResult.stats && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Tournament Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <div className="text-lg font-bold">
                      ${analysisResult.stats.totalProfit.toFixed(0)}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Profit</div>
                  </div>
                  
                  <div>
                    <div className="text-lg font-bold">
                      {analysisResult.stats.itmPercent.toFixed(1)}%
                    </div>
                    <div className="text-sm text-muted-foreground">ITM%</div>
                  </div>
                  
                  <div>
                    <div className="text-lg font-bold">
                      {analysisResult.stats.finalTablePercent.toFixed(1)}%
                    </div>
                    <div className="text-sm text-muted-foreground">Final Table%</div>
                  </div>
                  
                  <div>
                    <div className="text-lg font-bold">
                      ${analysisResult.stats.averageProfitPerTournament.toFixed(0)}
                    </div>
                    <div className="text-sm text-muted-foreground">Avg Profit/Tournament</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}