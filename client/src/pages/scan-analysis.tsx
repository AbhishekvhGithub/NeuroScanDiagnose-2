import { useRoute } from "wouter";
import { MRIViewer } from "@/components/mri-viewer";
import { AnalysisResults } from "@/components/analysis-results";
import { FeatureExtractionInfo } from "@/components/feature-extraction-info";
import { SecurityInfo } from "@/components/security-info";
import { PreprocessingInfo } from "@/components/preprocessing-info";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, FileText, Download, Plus, Calendar, User as UserIcon } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { Scan, DiagnosticReport } from "@shared/schema";
import { format } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function ScanAnalysis() {
  const [, params] = useRoute("/scan/:id");
  const [, setLocation] = useLocation();
  const scanId = params?.id;
  const { toast } = useToast();

  const { data: scan, isLoading, error } = useQuery<Scan>({
    queryKey: ["/api/scans", scanId],
    enabled: !!scanId,
    refetchInterval: (query) => {
      return query.state.data?.status === 'analyzing' ? 3000 : false;
    },
  });

  const { data: reports, isLoading: reportsLoading } = useQuery<DiagnosticReport[]>({
    queryKey: ["/api/scans", scanId, "reports"],
    enabled: !!scanId,
  });

  const generateReportMutation = useMutation({
    mutationFn: async () => {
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
      queryClient.invalidateQueries({ queryKey: ["/api/scans", scanId, "reports"] });
      queryClient.invalidateQueries({ queryKey: ["/api/scans", scanId] });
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

  const handleDownloadReport = (report: DiagnosticReport) => {
    const link = document.createElement('a');
    link.href = `/${report.filePath}`;
    link.download = report.filePath.split('/').pop() || 'report.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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
        <TabsList className="grid w-full grid-cols-4 bg-gradient-to-r from-primary/10 via-chart-2/10 to-chart-3/10">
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
          <TabsTrigger 
            value="reports"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-primary/80 data-[state=active]:text-primary-foreground"
            data-testid="tab-reports"
          >
            Report History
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
        <TabsContent value="reports" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Diagnostic Reports</CardTitle>
                  <CardDescription>Version history of generated diagnostic reports for this scan</CardDescription>
                </div>
                {scan.status === 'completed' && (
                  <Button
                    onClick={() => generateReportMutation.mutate()}
                    disabled={generateReportMutation.isPending}
                    size="sm"
                    data-testid="button-generate-report"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    {generateReportMutation.isPending ? 'Generating...' : 'Generate New Report'}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {reportsLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading reports...</div>
              ) : reports && reports.length > 0 ? (
                <div className="space-y-3">
                  {reports.map((report) => (
                    <div
                      key={report.id}
                      className="flex items-center justify-between p-4 rounded-lg border hover-elevate"
                      data-testid={`report-item-${report.id}`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="secondary">Version {report.version}</Badge>
                          {report.version === 1 && <Badge variant="outline">Latest</Badge>}
                        </div>
                        <p className="font-medium text-sm">{report.title || `Diagnostic Report v${report.version}`}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>{format(new Date(report.generatedAt), 'MMM dd, yyyy HH:mm')}</span>
                          </div>
                          {report.summary && (
                            <span className="line-clamp-1">{report.summary}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDownloadReport(report)}
                          data-testid={`button-download-report-${report.id}`}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download PDF
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">No diagnostic reports generated yet</p>
                  {scan.status === 'completed' && (
                    <Button
                      onClick={() => generateReportMutation.mutate()}
                      disabled={generateReportMutation.isPending}
                      data-testid="button-generate-first-report"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Generate First Report
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
