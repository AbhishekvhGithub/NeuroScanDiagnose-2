import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { UploadDialog } from "@/components/upload-dialog";
import { UploadZone } from "@/components/upload-zone";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Upload as UploadIcon, Brain } from "lucide-react";

export default function UploadPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showDialog, setShowDialog] = useState(false);

  const uploadMutation = useMutation({
    mutationFn: async (data: {
      file: File;
      patientId: string;
      patientName: string;
      patientAddress: string;
      patientPhoneNumber: string;
      paymentMethod: string;
      hospitalName: string;
    }) => {
      const formData = new FormData();
      formData.append('scan', data.file);
      formData.append('patientId', data.patientId);
      formData.append('patientName', data.patientName);
      formData.append('patientAddress', data.patientAddress);
      formData.append('patientPhoneNumber', data.patientPhoneNumber);
      formData.append('paymentMethod', data.paymentMethod);
      formData.append('hospitalName', data.hospitalName);

      const response = await fetch('/api/scans/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Upload failed');
      }

      return response.json();
    },
    onSuccess: (scan) => {
      queryClient.invalidateQueries({ queryKey: ['/api/scans'] });
      toast({
        title: "Scan Uploaded",
        description: "Your MRI scan is being analyzed. This may take a few moments.",
      });
      setSelectedFile(null);
      setLocation(`/scan/${scan.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleUpload = (file: File) => {
    setSelectedFile(file);
    setShowDialog(true);
  };

  const handleConfirm = (
    patientId: string,
    patientName: string,
    patientAddress: string,
    patientPhoneNumber: string,
    paymentMethod: string,
    hospitalName: string
  ) => {
    if (selectedFile) {
      uploadMutation.mutate({
        file: selectedFile,
        patientId,
        patientName,
        patientAddress,
        patientPhoneNumber,
        paymentMethod,
        hospitalName,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">Upload MRI Scan</h1>
        <p className="text-muted-foreground">
          Upload a brain MRI scan for AI-powered tumor detection and analysis
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Patient Info
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <CardDescription>
              Enter complete patient details including ID, name, contact information, and payment method
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Upload Scan
            </CardTitle>
            <UploadIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <CardDescription>
              Upload MRI scan files in DICOM, JPG, or PNG format up to 50MB in size
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              AI Analysis
            </CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <CardDescription>
              Advanced AI models analyze the scan to detect tumors and generate detailed diagnostic reports
            </CardDescription>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload MRI Scan</CardTitle>
          <CardDescription>
            Drag and drop your MRI scan file or click to browse
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UploadZone onUpload={handleUpload} />
        </CardContent>
      </Card>

      <UploadDialog
        open={showDialog}
        onOpenChange={setShowDialog}
        file={selectedFile}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
