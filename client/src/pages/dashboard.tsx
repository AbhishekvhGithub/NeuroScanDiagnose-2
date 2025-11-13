import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UploadZone } from "@/components/upload-zone";
import { UploadDialog } from "@/components/upload-dialog";
import { ScanCard } from "@/components/scan-card";
import { Button } from "@/components/ui/button";
import { Activity, Upload as UploadIcon, FolderOpen, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { generatePatientReport } from "@/lib/pdfGenerator";
import type { Scan } from "@shared/schema";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);

  // Redirect to login if not authenticated - from Replit Auth blueprint
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: scans = [], isLoading } = useQuery<Scan[]>({
    queryKey: ["/api/scans"],
    enabled: isAuthenticated,
  });

  const uploadMutation = useMutation({
    mutationFn: async ({ 
      file, 
      patientId, 
      patientName, 
      patientAddress, 
      patientPhoneNumber, 
      paymentMethod, 
      hospitalName 
    }: { 
      file: File; 
      patientId: string; 
      patientName: string; 
      patientAddress: string;
      patientPhoneNumber: string;
      paymentMethod: string;
      hospitalName: string;
    }) => {
      const formData = new FormData();
      formData.append('scan', file);
      formData.append('patientId', patientId);
      formData.append('patientName', patientName);
      formData.append('patientAddress', patientAddress);
      formData.append('patientPhoneNumber', patientPhoneNumber);
      formData.append('paymentMethod', paymentMethod);
      formData.append('hospitalName', hospitalName);

      const response = await fetch('/api/scans/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`${response.status}: ${await response.text()}`);
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scans"] });
      toast({
        title: "Success",
        description: "Scan uploaded successfully. Analysis in progress...",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to upload scan",
        variant: "destructive",
      });
    },
  });

  const handleUpload = (file: File) => {
    setPendingFile(file);
    setUploadDialogOpen(true);
  };

  const handleConfirmUpload = (
    patientId: string, 
    patientName: string, 
    patientAddress: string,
    patientPhoneNumber: string,
    paymentMethod: string,
    hospitalName: string
  ) => {
    if (pendingFile) {
      uploadMutation.mutate({ 
        file: pendingFile, 
        patientId, 
        patientName, 
        patientAddress,
        patientPhoneNumber,
        paymentMethod,
        hospitalName 
      });
      setPendingFile(null);
    }
  };

  const handleViewScan = (id: string) => {
    setLocation(`/scan/${id}`);
  };

  const handleDownloadReport = (id: string) => {
    const scan = scans.find(s => s.id === id);
    if (scan) {
      generatePatientReport(scan);
      toast({
        title: "Report Downloaded",
        description: `Report for ${scan.patientName} has been downloaded`,
      });
    }
  };

  if (authLoading || !isAuthenticated) {
    return null;
  }

  const stats = {
    totalScans: scans.length,
    analyzing: scans.filter(s => s.status === "analyzing").length,
    completed: scans.filter(s => s.status === "completed").length,
    detectionRate: scans.length > 0 ? Math.round((scans.filter(s => s.tumorDetected).length / scans.length) * 100) : 0,
  };

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-md bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 dark:from-blue-600 dark:via-blue-700 dark:to-blue-800 p-8 text-white">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -ml-24 -mb-24"></div>
        <div className="relative">
          <h1 className="text-3xl font-semibold mb-2" data-testid="text-page-title">
            Dashboard
          </h1>
          <p className="text-blue-100">
            Upload and analyze brain MRI scans for tumor detection
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="relative overflow-hidden bg-gradient-to-br from-purple-500 to-purple-600 dark:from-purple-600 dark:to-purple-700 border-0 text-white">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16"></div>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white">Total Scans</CardTitle>
            <FolderOpen className="h-4 w-4 text-purple-100" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-total-scans">
              {stats.totalScans}
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden bg-gradient-to-br from-orange-500 to-orange-600 dark:from-orange-600 dark:to-orange-700 border-0 text-white">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16"></div>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white">Analyzing</CardTitle>
            <Activity className="h-4 w-4 text-orange-100" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-analyzing-count">
              {stats.analyzing}
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden bg-gradient-to-br from-green-500 to-green-600 dark:from-green-600 dark:to-green-700 border-0 text-white">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16"></div>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white">Completed</CardTitle>
            <UploadIcon className="h-4 w-4 text-green-100" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-completed-count">
              {stats.completed}
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden bg-gradient-to-br from-blue-500 to-blue-600 dark:from-blue-600 dark:to-blue-700 border-0 text-white">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16"></div>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white">Detection Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-100" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-detection-rate">
              {stats.detectionRate}%
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Upload New Scan</h2>
        <UploadZone onUpload={handleUpload} />
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Recent Scans</h2>
          <Button variant="outline" onClick={() => setLocation("/cases")} data-testid="button-view-all">
            View All
          </Button>
        </div>
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading scans...</div>
        ) : scans.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No scans uploaded yet. Upload your first MRI scan above.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {scans.slice(0, 6).map((scan) => (
              <ScanCard
                key={scan.id}
                id={scan.id!}
                patientId={scan.patientId}
                patientName={scan.patientName}
                patientAddress={scan.patientAddress}
                patientPhoneNumber={scan.patientPhoneNumber}
                paymentMethod={scan.paymentMethod}
                hospitalName={scan.hospitalName}
                uploadDate={new Date(scan.uploadDate)}
                status={scan.status as any}
                tumorType={scan.tumorType || undefined}
                confidence={scan.confidence || undefined}
                onView={handleViewScan}
                onDownload={handleDownloadReport}
              />
            ))}
          </div>
        )}
      </div>

      <UploadDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        file={pendingFile}
        onConfirm={handleConfirmUpload}
      />
    </div>
  );
}
