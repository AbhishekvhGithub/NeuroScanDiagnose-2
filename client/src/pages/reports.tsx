import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import type { Scan } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { 
  FileText, 
  Calendar, 
  User, 
  Download,
  AlertCircle,
  CheckCircle,
  TrendingUp
} from "lucide-react";
import { generatePatientReport } from "@/lib/pdfGenerator";

export default function ReportsPage() {
  const [, setLocation] = useLocation();

  const { data: scans, isLoading } = useQuery<Scan[]>({
    queryKey: ['/api/scans'],
  });

  const completedScans = scans?.filter(scan => scan.status === 'completed' && scan.reportGenerated) || [];

  const handleViewReport = (id: string) => {
    setLocation(`/report/${id}`);
  };

  const handleDownloadPDF = async (scan: Scan) => {
    await generatePatientReport(scan);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-muted-foreground">Loading reports...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">Diagnostic Reports</h1>
          <p className="text-muted-foreground">
            View and download all completed diagnostic reports
          </p>
        </div>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          {completedScans.length} Reports
        </Badge>
      </div>

      {completedScans.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              No diagnostic reports available yet. Upload and analyze scans to generate reports.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {completedScans.map((scan) => (
            <Card key={scan.id} data-testid={`card-report-${scan.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <CardTitle className="text-base">Report #{scan.id.slice(0, 8)}</CardTitle>
                  <Badge 
                    variant={scan.tumorDetected ? 'destructive' : 'default'}
                    className="text-xs"
                  >
                    {scan.tumorDetected ? (
                      <AlertCircle className="h-3 w-3 mr-1" />
                    ) : (
                      <CheckCircle className="h-3 w-3 mr-1" />
                    )}
                    {scan.tumorDetected ? 'Tumor Detected' : 'Clear'}
                  </Badge>
                </div>
                <CardDescription className="space-y-1">
                  <div className="flex items-center gap-2" data-testid={`text-patient-${scan.id}`}>
                    <User className="h-3 w-3" />
                    <span className="text-sm">{scan.patientName}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-xs" data-testid={`text-id-${scan.id}`}>
                    {scan.patientId}
                  </div>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-3 w-3 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      {format(new Date(scan.reportGenerated!), 'MMM dd, yyyy')}
                    </span>
                  </div>

                  {scan.tumorDetected && scan.confidence && (
                    <div className="flex items-center gap-2 text-sm">
                      <TrendingUp className="h-3 w-3 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {scan.confidence}% Confidence
                      </span>
                    </div>
                  )}

                  {scan.tumorDetected && scan.tumorType && (
                    <div className="pt-2 border-t">
                      <p className="text-xs font-medium mb-1">Classification</p>
                      <p className="text-sm text-muted-foreground" data-testid={`text-type-${scan.id}`}>
                        {scan.tumorType}
                      </p>
                    </div>
                  )}

                  {scan.tumorDetected && scan.tumorLocation && (
                    <div>
                      <p className="text-xs font-medium mb-1">Location</p>
                      <p className="text-sm text-muted-foreground" data-testid={`text-location-${scan.id}`}>
                        {scan.tumorLocation}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => handleViewReport(scan.id)}
                    className="w-full"
                    data-testid={`button-view-${scan.id}`}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    View Report
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadPDF(scan)}
                    className="w-full"
                    data-testid={`button-download-${scan.id}`}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download PDF
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
