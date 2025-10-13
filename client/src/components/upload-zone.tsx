import { useState, useCallback } from "react";
import { Upload, FileImage, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface UploadZoneProps {
  onUpload: (file: File) => void;
}

export function UploadZone({ onUpload }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && (droppedFile.type.startsWith("image/") || droppedFile.name.endsWith(".dcm"))) {
      processFile(droppedFile);
    }
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  }, []);

  const processFile = (selectedFile: File) => {
    setFile(selectedFile);
    setUploading(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploading(false);
          onUpload(selectedFile);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  return (
    <Card className="p-8">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-md transition-colors ${
          isDragging ? "border-primary bg-primary/5" : "border-border"
        } ${file && !uploading ? "border-chart-2" : ""}`}
      >
        <input
          type="file"
          id="file-upload"
          className="hidden"
          accept="image/*,.dcm"
          onChange={handleFileInput}
          data-testid="input-file-upload"
        />
        <label
          htmlFor="file-upload"
          className="flex flex-col items-center justify-center py-16 cursor-pointer"
        >
          {!file ? (
            <>
              <Upload className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium mb-2" data-testid="text-upload-instruction">
                Drop MRI scan here or click to browse
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                Supports DICOM, JPG, PNG formats
              </p>
              <div className="flex gap-2">
                <Badge variant="secondary">DICOM</Badge>
                <Badge variant="secondary">JPG</Badge>
                <Badge variant="secondary">PNG</Badge>
              </div>
            </>
          ) : (
            <>
              {uploading ? (
                <>
                  <FileImage className="h-12 w-12 text-primary mb-4" />
                  <p className="text-lg font-medium mb-2" data-testid="text-upload-status">
                    Uploading {file.name}...
                  </p>
                  <div className="w-64 mt-4">
                    <Progress value={progress} data-testid="progress-upload" />
                    <p className="text-sm text-muted-foreground mt-2 text-center">
                      {progress}%
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-12 w-12 text-chart-2 mb-4" />
                  <p className="text-lg font-medium mb-2" data-testid="text-upload-complete">
                    Upload complete
                  </p>
                  <p className="text-sm text-muted-foreground">{file.name}</p>
                </>
              )}
            </>
          )}
        </label>
      </div>
    </Card>
  );
}
