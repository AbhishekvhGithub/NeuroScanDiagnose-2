import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import type { Scan, DiagnosticReport } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { format } from "date-fns";
import { 
  FileText, 
  Calendar, 
  User, 
  Download,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Plus
} from "lucide-react";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ScanWithReports extends Scan {
  reports?: DiagnosticReport[];
}

export default function ReportsPage() {
  const [, setLocation] = useLocation();
  const [expandedScans, setExpandedScans] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const { data: scans, isLoading: scansLoading } = useQuery<Scan[]>({
    queryKey: ['/api/scans'],
  });

  const { data: allReports, isLoading: reportsLoading } = useQuery<DiagnosticReport[]>({
    queryKey: ['/api/reports'],
  });

  const generateReportMutation = useMutation({
    mutationFn: async (scanId: string) => {
      const response = await fetch(`/api/scans/${scanId}/reports/generate`, {
        method: 'POST',
        body: JSON.stringify({}),
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) {
        throw new Error(await response.text());
      }
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reports'] });
      queryClient.invalidateQueries({ queryKey: ['/api/scans'] });
      toast({
        title: "Report Generated",
        description: "Diagnostic report has been generated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate diagnostic report.",
        variant: "destructive",
      });
    },
  });

  const completedScans = scans?.filter(scan => scan.status === 'completed') || [];
  
  const scansWithReports: ScanWithReports[] = completedScans.map(scan => ({
    ...scan,
    reports: allReports?.filter(report => report.scanId === scan.id) || [],
  }));

  const toggleScanExpansion = (scanId: string) => {
    setExpandedScans(prev => {
      const newSet = new Set(prev);
      if (newSet.has(scanId)) {
        newSet.delete(scanId);
      } else {
        newSet.add(scanId);
      }
      return newSet;
    });
  };

  const handleViewReport = (id: string) => {
    setLocation(`/report/${id}`);
  };

  const handleDownloadReport = (report: DiagnosticReport) => {
    const link = document.createElement('a');
    link.href = `/${report.filePath}`;
    link.download = report.filePath.split('/').pop() || 'report.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleGenerateReport = (scanId: string) => {
    generateReportMutation.mutate(scanId);
  };

  const isLoading = scansLoading || reportsLoading;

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
            View and download all completed diagnostic reports with version history
          </p>
        </div>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          {scansWithReports.length} Scans
        </Badge>
      </div>

      {scansWithReports.length === 0 ? (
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
          {scansWithReports.map((scan) => {
            const isExpanded = expandedScans.has(scan.id);
            const hasReports = scan.reports && scan.reports.length > 0;
            const latestReport = scan.reports?.[0];

            return (
              <Card key={scan.id} data-testid={`card-report-${scan.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <CardTitle className="text-base">Scan #{scan.id.slice(0, 8)}</CardTitle>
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
                        {format(new Date(scan.uploadDate), 'MMM dd, yyyy')}
                      </span>
                    </div>

                    {hasReports && scan.reports && (
                      <div className="flex items-center gap-2 text-sm">
                        <FileText className="h-3 w-3 text-muted-foreground" />
                        <span className="text-muted-foreground">
                          {scan.reports.length} Report{scan.reports.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    )}

                    {scan.tumorDetected && scan.confidence && (
                      <div className="flex items-center gap-2 text-sm">
                        <TrendingUp className="h-3 w-3 text-muted-foreground" />
                        <span className="text-muted-foreground">
                          {scan.confidence}% Confidence
                        </span>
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
                      View Scan Details
                    </Button>

                    {hasReports ? (
                      <>
                        {latestReport && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownloadReport(latestReport)}
                            className="w-full"
                            data-testid={`button-download-latest-${scan.id}`}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Download Latest (v{latestReport.version})
                          </Button>
                        )}

                        {scan.reports && scan.reports.length > 1 && (
                          <Collapsible open={isExpanded} onOpenChange={() => toggleScanExpansion(scan.id)}>
                            <CollapsibleTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="w-full"
                                data-testid={`button-toggle-history-${scan.id}`}
                              >
                                {isExpanded ? (
                                  <>
                                    <ChevronUp className="h-4 w-4 mr-2" />
                                    Hide History
                                  </>
                                ) : (
                                  <>
                                    <ChevronDown className="h-4 w-4 mr-2" />
                                    Show {scan.reports.length - 1} Older Version{scan.reports.length - 1 !== 1 ? 's' : ''}
                                  </>
                                )}
                              </Button>
                            </CollapsibleTrigger>
                            <CollapsibleContent className="space-y-2 mt-2">
                              {scan.reports.slice(1).map((report) => (
                                <div 
                                  key={report.id} 
                                  className="flex items-center justify-between gap-2 p-2 rounded bg-muted/50"
                                  data-testid={`report-version-${report.id}`}
                                >
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-medium">Version {report.version}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {format(new Date(report.generatedAt), 'MMM dd, yyyy')}
                                    </p>
                                  </div>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleDownloadReport(report)}
                                    className="h-7 px-2"
                                    data-testid={`button-download-${report.id}`}
                                  >
                                    <Download className="h-3 w-3" />
                                  </Button>
                                </div>
                              ))}
                            </CollapsibleContent>
                          </Collapsible>
                        )}
                      </>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleGenerateReport(scan.id)}
                        disabled={generateReportMutation.isPending}
                        className="w-full"
                        data-testid={`button-generate-${scan.id}`}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        {generateReportMutation.isPending ? 'Generating...' : 'Generate Report'}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
