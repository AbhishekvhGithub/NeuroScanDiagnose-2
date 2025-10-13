import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UploadZone } from "@/components/upload-zone";
import { ScanCard } from "@/components/scan-card";
import { Button } from "@/components/ui/button";
import { Activity, Upload as UploadIcon, FolderOpen, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";

// TODO: Remove mock data when implementing real backend
const mockScans = [
  {
    id: "1",
    patientId: "PT-2024-001",
    patientName: "John Doe",
    uploadDate: new Date(Date.now() - 1000 * 60 * 30),
    status: "completed" as const,
    tumorType: "Benign Meningioma",
    confidence: 94,
  },
  {
    id: "2",
    patientId: "PT-2024-002",
    patientName: "Jane Smith",
    uploadDate: new Date(Date.now() - 1000 * 60 * 60 * 2),
    status: "analyzing" as const,
  },
  {
    id: "3",
    patientId: "PT-2024-003",
    patientName: "Robert Johnson",
    uploadDate: new Date(Date.now() - 1000 * 60 * 60 * 5),
    status: "completed" as const,
    tumorType: "Malignant Glioblastoma",
    confidence: 89,
  },
];

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [scans, setScans] = useState(mockScans);

  const handleUpload = (file: File) => {
    console.log("File uploaded:", file.name);
    // TODO: Implement actual upload logic
  };

  const handleViewScan = (id: string) => {
    console.log("View scan:", id);
    setLocation(`/scan/${id}`);
  };

  const handleDownloadReport = (id: string) => {
    console.log("Download report:", id);
    // TODO: Implement actual download logic
  };

  const stats = {
    totalScans: scans.length,
    analyzing: scans.filter(s => s.status === "analyzing").length,
    completed: scans.filter(s => s.status === "completed").length,
    detectionRate: 67,
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold mb-2" data-testid="text-page-title">
          Dashboard
        </h1>
        <p className="text-muted-foreground">
          Upload and analyze brain MRI scans for tumor detection
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Scans</CardTitle>
            <FolderOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-total-scans">
              {stats.totalScans}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Analyzing</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-analyzing-count">
              {stats.analyzing}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <UploadIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-completed-count">
              {stats.completed}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Detection Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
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
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {scans.map((scan) => (
            <ScanCard
              key={scan.id}
              {...scan}
              onView={handleViewScan}
              onDownload={handleDownloadReport}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
