import { useRoute } from "wouter";
import { MRIViewer } from "@/components/mri-viewer";
import { AnalysisResults } from "@/components/analysis-results";
import { Button } from "@/components/ui/button";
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
    </div>
  );
}
