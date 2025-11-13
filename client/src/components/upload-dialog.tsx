import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface UploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  file: File | null;
  onConfirm: (patientId: string, patientName: string, hospitalName: string) => void;
}

export function UploadDialog({ open, onOpenChange, file, onConfirm }: UploadDialogProps) {
  const [patientId, setPatientId] = useState("");
  const [patientName, setPatientName] = useState("");
  const [hospitalName, setHospitalName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (patientId && patientName && hospitalName) {
      onConfirm(patientId, patientName, hospitalName);
      setPatientId("");
      setPatientName("");
      setHospitalName("");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="dialog-upload">
        <DialogHeader>
          <DialogTitle>Patient Information</DialogTitle>
          <DialogDescription>
            Enter patient details before uploading the MRI scan
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="patientId">Patient ID</Label>
              <Input
                id="patientId"
                placeholder="PT-2024-001"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                required
                data-testid="input-patient-id"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="patientName">Patient Name</Label>
              <Input
                id="patientName"
                placeholder="John Doe"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                required
                data-testid="input-patient-name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="hospitalName">Hospital Name</Label>
              <Input
                id="hospitalName"
                placeholder="Central Medical Center"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                required
                data-testid="input-hospital-name"
              />
            </div>
            {file && (
              <div className="text-sm text-muted-foreground">
                File: {file.name}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel-upload"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!patientId || !patientName || !hospitalName}
              data-testid="button-confirm-upload"
            >
              Upload Scan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
