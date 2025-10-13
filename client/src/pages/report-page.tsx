import { useRoute } from "wouter";
import { ReportView } from "@/components/report-view";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

export default function ReportPage() {
  const [, params] = useRoute("/report/:id");
  const [, setLocation] = useLocation();
  const scanId = params?.id;

  // TODO: Remove mock data when implementing real backend
  const mockReportData = {
    reportId: `RPT-2024-${scanId}`,
    patientName: "John Doe",
    patientId: "PT-2024-001",
    scanDate: new Date(),
    radiologistName: "Sarah Johnson",
    findings: [
      "Hyperdense lesion identified in the right frontal lobe measuring approximately 24 × 18 mm",
      "Mass effect with midline shift of 3mm to the left",
      "Perilesional edema present, extending into surrounding white matter",
      "No evidence of hemorrhage or calcification within the lesion",
    ],
    diagnosis:
      "The imaging findings are consistent with a malignant glioblastoma in the right frontal lobe. The lesion demonstrates irregular margins and significant mass effect, characteristics typically associated with high-grade gliomas.",
    recommendations: [
      "Immediate neurosurgical consultation for evaluation and management",
      "MRI with contrast for better tissue characterization",
      "Biopsy recommended for histopathological confirmation",
      "Follow-up imaging in 2-3 weeks to monitor progression",
    ],
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setLocation(`/scan/${scanId}`)}
          data-testid="button-back"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Diagnostic Report
          </h1>
          <p className="text-sm text-muted-foreground">
            Comprehensive analysis and recommendations
          </p>
        </div>
      </div>

      <ReportView {...mockReportData} />
    </div>
  );
}
