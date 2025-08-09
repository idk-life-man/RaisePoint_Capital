import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Upload, FileText, AlertCircle, CheckCircle, TrendingUp } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface UploadResult {
  success: boolean;
  handsProcessed: number;
  errors: string[];
  analysisTriggered?: boolean;
}

export default function UploadHands() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [handText, setHandText] = useState("");
  const [uploadMethod, setUploadMethod] = useState<"file" | "text">("file");
  const [gameType, setGameType] = useState("");
  const [stakes, setStakes] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (data: any) => {
      const formData = new FormData();
      
      if (uploadMethod === "file" && selectedFile) {
        formData.append("file", selectedFile);
      } else {
        formData.append("handText", handText);
      }
      
      formData.append("gameType", gameType);
      formData.append("stakes", stakes);
      formData.append("method", uploadMethod);

      const response = await fetch("/api/hand-histories/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      return await response.json();
    },
    onSuccess: (result: UploadResult) => {
      setUploadResult(result);
      setUploadProgress(100);
      
      if (result.success) {
        toast({
          title: "Upload Successful",
          description: `Processed ${result.handsProcessed} hands. Analysis started!`,
        });
        
        // Invalidate relevant queries to refresh data
        queryClient.invalidateQueries({ queryKey: ["/api/players"] });
        queryClient.invalidateQueries({ queryKey: ["/api/hand-histories"] });
        
        // Reset form
        setSelectedFile(null);
        setHandText("");
        setUploadProgress(0);
      } else {
        toast({
          title: "Upload Issues",
          description: `Processed ${result.handsProcessed} hands with some errors.`,
          variant: "destructive",
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
      setUploadProgress(0);
    },
  });

  const analyzePlayerMutation = useMutation({
    mutationFn: async (playerId: string) => {
      const res = await apiRequest("POST", `/api/players/${playerId}/analyze`);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Analysis Complete",
        description: "Player Raise Point Capital score has been updated!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/players"] });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Auto-detect some common formats
      if (file.name.toLowerCase().includes("pokerstars")) {
        setGameType("NL Hold'em");
      }
    }
  };

  const handleUpload = () => {
    if (uploadMethod === "file" && !selectedFile) {
      toast({
        title: "No File Selected",
        description: "Please select a hand history file to upload.",
        variant: "destructive",
      });
      return;
    }

    if (uploadMethod === "text" && !handText.trim()) {
      toast({
        title: "No Hand History Text",
        description: "Please paste hand history text to analyze.",
        variant: "destructive",
      });
      return;
    }

    if (!gameType || !stakes) {
      toast({
        title: "Missing Information",
        description: "Please specify game type and stakes.",
        variant: "destructive",
      });
      return;
    }

    setUploadProgress(10);
    uploadMutation.mutate({});
  };

  const supportedFormats = [
    "PokerStars Hand History (.txt)",
    "888poker Hand History (.txt)", 
    "PartyPoker Hand History (.txt)",
    "GGPoker Hand History (.txt)",
    "Raw text format"
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Upload className="w-5 h-5" />
            <span>Hand History Upload</span>
          </CardTitle>
          <p className="text-sm text-gray-600">
            Upload hand histories for advanced Raise Point Capital analysis
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Upload Method Selection */}
          <div>
            <Label>Upload Method</Label>
            <Select value={uploadMethod} onValueChange={(value: "file" | "text") => setUploadMethod(value)}>
              <SelectTrigger data-testid="select-upload-method">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="file">Upload File</SelectItem>
                <SelectItem value="text">Paste Text</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* File Upload */}
          {uploadMethod === "file" && (
            <div>
              <Label htmlFor="file-upload">Hand History File</Label>
              <Input
                id="file-upload"
                type="file"
                accept=".txt,.log"
                onChange={handleFileSelect}
                data-testid="input-file-upload"
              />
              {selectedFile && (
                <p className="text-sm text-gray-600 mt-2">
                  Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                </p>
              )}
            </div>
          )}

          {/* Text Upload */}
          {uploadMethod === "text" && (
            <div>
              <Label htmlFor="hand-text">Hand History Text</Label>
              <Textarea
                id="hand-text"
                placeholder="Paste your hand history text here..."
                value={handText}
                onChange={(e) => setHandText(e.target.value)}
                rows={8}
                data-testid="textarea-hand-text"
              />
            </div>
          )}

          {/* Game Settings */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Game Type</Label>
              <Select value={gameType} onValueChange={setGameType}>
                <SelectTrigger data-testid="select-game-type">
                  <SelectValue placeholder="Select game type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NL Hold'em">No Limit Hold'em</SelectItem>
                  <SelectItem value="PLO">Pot Limit Omaha</SelectItem>
                  <SelectItem value="PLO5">5-Card PLO</SelectItem>
                  <SelectItem value="Fixed Limit">Fixed Limit Hold'em</SelectItem>
                  <SelectItem value="Tournament">Tournament</SelectItem>
                  <SelectItem value="SNG">Sit & Go</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Stakes</Label>
              <Select value={stakes} onValueChange={setStakes}>
                <SelectTrigger data-testid="select-stakes">
                  <SelectValue placeholder="Select stakes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="$0.01/$0.02">$0.01/$0.02</SelectItem>
                  <SelectItem value="$0.02/$0.05">$0.02/$0.05</SelectItem>
                  <SelectItem value="$0.05/$0.10">$0.05/$0.10</SelectItem>
                  <SelectItem value="$0.10/$0.25">$0.10/$0.25</SelectItem>
                  <SelectItem value="$0.25/$0.50">$0.25/$0.50</SelectItem>
                  <SelectItem value="$0.50/$1.00">$0.50/$1.00</SelectItem>
                  <SelectItem value="$1/$2">$1/$2</SelectItem>
                  <SelectItem value="$2/$5">$2/$5</SelectItem>
                  <SelectItem value="$5/$10">$5/$10</SelectItem>
                  <SelectItem value="$10/$25">$10/$25</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Upload Progress */}
          {uploadProgress > 0 && uploadProgress < 100 && (
            <div>
              <Label>Upload Progress</Label>
              <Progress value={uploadProgress} className="mt-2" />
              <p className="text-sm text-gray-600 mt-1">Processing hand histories...</p>
            </div>
          )}

          {/* Upload Results */}
          {uploadResult && (
            <Alert className={uploadResult.success ? "border-green-200 bg-green-50" : "border-yellow-200 bg-yellow-50"}>
              <div className="flex items-center space-x-2">
                {uploadResult.success ? (
                  <CheckCircle className="w-4 h-4 text-green-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-yellow-600" />
                )}
                <AlertDescription>
                  <div className="space-y-2">
                    <p>
                      <strong>Processed:</strong> {uploadResult.handsProcessed} hands
                    </p>
                    {uploadResult.errors.length > 0 && (
                      <div>
                        <p><strong>Issues:</strong></p>
                        <ul className="list-disc list-inside text-sm">
                          {uploadResult.errors.slice(0, 3).map((error, index) => (
                            <li key={index}>{error}</li>
                          ))}
                          {uploadResult.errors.length > 3 && (
                            <li>... and {uploadResult.errors.length - 3} more issues</li>
                          )}
                        </ul>
                      </div>
                    )}
                    {uploadResult.analysisTriggered && (
                      <p className="flex items-center space-x-1 text-green-600">
                        <TrendingUp className="w-4 h-4" />
                        <span>Raise Point Capital analysis started</span>
                      </p>
                    )}
                  </div>
                </AlertDescription>
              </div>
            </Alert>
          )}

          {/* Upload Button */}
          <Button
            onClick={handleUpload}
            disabled={uploadMutation.isPending}
            className="w-full"
            data-testid="button-upload-hands"
          >
            {uploadMutation.isPending ? (
              "Processing..."
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Upload & Analyze
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Supported Formats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>Supported Formats</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {supportedFormats.map((format, index) => (
              <li key={index} className="flex items-center space-x-2 text-sm">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>{format}</span>
              </li>
            ))}
          </ul>
          <Alert className="mt-4">
            <AlertCircle className="w-4 h-4" />
            <AlertDescription>
              <strong>Privacy Note:</strong> Hand histories are processed securely and used only for analysis. 
              Sensitive data is encrypted and access is restricted to authorized personnel only.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}