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

export default function ScanAnalysis() {
  const [, params] = useRoute("/scan/:id");
  const [, setLocation] = useLocation();
  const scanId = params?.id;

  // TODO: Remove mock data when implementing real backend
  const mockScanData = {
    imageUrl: "https://via.placeholder.com/512x512/1a1a1a/ffffff?text=MRI+Scan",
    tumorDetected: true,
    tumorType: "Malignant Glioblastoma",
    confidence: 92,
    tumorSize: "24 × 18 mm",
    tumorLocation: "Right Frontal Lobe",
    features: {
      texture: 87,
      shape: 78,
      intensity: 91,
    },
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
            imageUrl={mockScanData.imageUrl}
            tumorDetected={mockScanData.tumorDetected}
            showOverlay={true}
          />
        </div>

        <div>
          <AnalysisResults
            tumorDetected={mockScanData.tumorDetected}
            tumorType={mockScanData.tumorType}
            confidence={mockScanData.confidence}
            tumorSize={mockScanData.tumorSize}
            tumorLocation={mockScanData.tumorLocation}
            features={mockScanData.features}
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
            texture={mockScanData.features.texture}
            shape={mockScanData.features.shape}
            intensity={mockScanData.features.intensity}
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
