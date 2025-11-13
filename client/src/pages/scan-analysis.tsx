import { useRoute } from "wouter";
import { MRIViewer } from "@/components/mri-viewer";
import { AnalysisResults } from "@/components/analysis-results";
import { FeatureExtractionInfo } from "@/components/feature-extraction-info";
import { SecurityInfo } from "@/components/security-info";
import { PreprocessingInfo } from "@/components/preprocessing-info";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, FileText } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { Scan } from "@shared/schema";

export default function ScanAnalysis() {
  const [, params] = useRoute("/scan/:id");
  const [, setLocation] = useLocation();
  const scanId = params?.id;

  const { data: scan, isLoading, error } = useQuery<Scan>({
    queryKey: ["/api/scans", scanId],
    enabled: !!scanId,
    refetchInterval: (query) => {
      return query.state.data?.status === 'analyzing' ? 3000 : false;
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center">
          <div className="text-lg font-semibold mb-2">Loading scan...</div>
          <div className="text-sm text-muted-foreground">Please wait</div>
        </div>
      </div>
    );
  }

  if (error || !scan) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center">
          <div className="text-lg font-semibold mb-2 text-destructive">Scan not found</div>
          <Button onClick={() => setLocation("/")} className="mt-4" data-testid="button-back-to-dashboard">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const features = (scan.analysisData as any)?.features || {
    texture: 0,
    shape: 0,
    intensity: 0,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setLocation("/")}
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">
              Scan Analysis
            </h1>
            <p className="text-sm text-muted-foreground font-mono">
              Scan ID: {scanId}
            </p>
          </div>
        </div>
        <Button onClick={() => setLocation(`/report/${scanId}`)} data-testid="button-view-report">
          <FileText className="h-4 w-4 mr-2" />
          View Report
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MRIViewer
            imageUrl={scan.imageUrl}
            tumorDetected={!!scan.tumorDetected}
            showOverlay={true}
            tumorLocation={scan.tumorLocation || undefined}
            tumorSize={scan.tumorSize || undefined}
            features={features}
          />
        </div>

        <div>
          <AnalysisResults
            tumorDetected={!!scan.tumorDetected}
            tumorType={scan.tumorType || "N/A"}
            confidence={scan.confidence || 0}
            tumorSize={scan.tumorSize || "N/A"}
            tumorLocation={scan.tumorLocation || "N/A"}
            features={features}
          />
        </div>
      </div>

      <Tabs defaultValue="features" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-gradient-to-r from-primary/10 via-chart-2/10 to-chart-3/10">
          <TabsTrigger 
            value="features" 
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-primary/80 data-[state=active]:text-primary-foreground"
            data-testid="tab-features"
          >
            Feature Extraction
          </TabsTrigger>
          <TabsTrigger 
            value="preprocessing"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-chart-2 data-[state=active]:to-chart-2/80 data-[state=active]:text-white"
            data-testid="tab-preprocessing"
          >
            Preprocessing
          </TabsTrigger>
          <TabsTrigger 
            value="security"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-chart-3 data-[state=active]:to-chart-3/80 data-[state=active]:text-white"
            data-testid="tab-security"
          >
            Security
          </TabsTrigger>
        </TabsList>
        <TabsContent value="features" className="mt-6">
          <FeatureExtractionInfo
            texture={features.texture}
            shape={features.shape}
            intensity={features.intensity}
          />
        </TabsContent>
        <TabsContent value="preprocessing" className="mt-6">
          <PreprocessingInfo />
        </TabsContent>
        <TabsContent value="security" className="mt-6">
          <SecurityInfo />
        </TabsContent>
      </Tabs>
    </div>
  );
}
