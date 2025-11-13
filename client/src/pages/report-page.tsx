import { useRoute } from "wouter";
import { ReportView } from "@/components/report-view";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { Scan } from "@shared/schema";
import { generatePatientReport } from "@/lib/pdfGenerator";

export default function ReportPage() {
  const [, params] = useRoute("/report/:id");
  const [, setLocation] = useLocation();
  const scanId = params?.id;

  const { data: scan, isLoading, error } = useQuery<Scan>({
    queryKey: ["/api/scans", scanId],
    queryFn: async () => {
      const response = await fetch(`/api/scans/${scanId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch scan');
      }
      return response.json();
    },
    enabled: !!scanId,
  });

  const handleDownload = async () => {
    if (scan) {
      await generatePatientReport(scan);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading report...</div>
      </div>
    );
  }

  if (error || !scan) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-destructive">
          {error ? 'Failed to load scan data' : 'Scan not found'}
        </div>
      </div>
    );
  }

  const reportData = {
    reportId: `RPT-${scan.id}`,
    patientName: scan.patientName,
    patientId: scan.patientId,
    patientAddress: scan.patientAddress,
    patientPhoneNumber: scan.patientPhoneNumber,
    hospitalName: scan.hospitalName,
    scanDate: new Date(scan.uploadDate),
    radiologistName: "AI System",
    imageUrl: scan.imageUrl,
    tumorDetected: !!scan.tumorDetected,
    tumorType: scan.tumorType || undefined,
    tumorLocation: scan.tumorLocation || undefined,
    tumorSize: scan.tumorSize || undefined,
    confidence: scan.confidence || undefined,
    findings: scan.tumorDetected
      ? [
          `${scan.tumorType || "Tumor"} identified in ${scan.tumorLocation || "the brain"}`,
          `Lesion size: ${scan.tumorSize || "Not specified"}`,
          `Detection confidence: ${scan.confidence || 0}%`,
        ]
      : ["No tumor detected in the scan"],
    diagnosis: scan.tumorDetected
      ? `The imaging findings indicate a ${scan.tumorType || "tumor"} with ${scan.confidence || 0}% confidence. Further medical evaluation is recommended.`
      : "No significant abnormalities detected in the brain scan.",
    recommendations: scan.tumorDetected
      ? [
          "Consult with a neurologist for further evaluation",
          "Consider additional imaging studies for confirmation",
          "Follow treatment plan as prescribed by physician",
        ]
      : ["Continue regular health monitoring", "Maintain healthy lifestyle"],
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

      <ReportView {...reportData} onDownload={handleDownload} />
    </div>
  );
}
