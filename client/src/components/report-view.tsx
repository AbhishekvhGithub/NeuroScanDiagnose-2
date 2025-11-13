import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Share2, Archive, Calendar, User, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface ReportViewProps {
  reportId: string;
  patientName: string;
  patientId: string;
  patientAddress?: string;
  patientPhoneNumber?: string;
  paymentMethod?: string;
  hospitalName?: string;
  scanDate: Date;
  radiologistName: string;
  findings: string[];
  diagnosis: string;
  recommendations: string[];
  imageUrl?: string;
  onDownload?: () => void;
}

export function ReportView({
  reportId,
  patientName,
  patientId,
  patientAddress,
  patientPhoneNumber,
  paymentMethod,
  hospitalName,
  scanDate,
  radiologistName,
  findings,
  diagnosis,
  recommendations,
  imageUrl,
  onDownload,
}: ReportViewProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2 mb-2">
                <FileText className="h-5 w-5 text-primary" />
                Diagnostic Report
              </CardTitle>
              <p className="text-sm text-muted-foreground font-mono" data-testid="text-report-id">
                Report ID: {reportId}
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={onDownload} data-testid="button-download-pdf">
                <Download className="h-4 w-4 mr-2" />
                PDF
              </Button>
              <Button size="sm" variant="outline" data-testid="button-share-report">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
              <Button size="sm" variant="outline" data-testid="button-archive-report">
                <Archive className="h-4 w-4 mr-2" />
                Archive
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                Patient Information
              </div>
              <p className="font-medium" data-testid="text-patient-name">{patientName}</p>
              <p className="text-sm text-muted-foreground font-mono" data-testid="text-patient-id">
                {patientId}
              </p>
              {patientPhoneNumber && (
                <p className="text-sm text-muted-foreground" data-testid="text-patient-phone">
                  {patientPhoneNumber}
                </p>
              )}
              {patientAddress && (
                <p className="text-sm text-muted-foreground" data-testid="text-patient-address">
                  {patientAddress}
                </p>
              )}
              {hospitalName && (
                <p className="text-sm text-muted-foreground" data-testid="text-hospital-name">
                  {hospitalName}
                </p>
              )}
              {paymentMethod && (
                <p className="text-sm text-muted-foreground" data-testid="text-payment-method">
                  Payment: {paymentMethod.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                Scan Date
              </div>
              <p className="font-medium" data-testid="text-scan-date">
                {scanDate.toLocaleDateString()}
              </p>
            </div>
          </div>

          <Separator />

          {imageUrl && (
            <>
              <div className="space-y-3">
                <h3 className="font-semibold">MRI Scan Image</h3>
                <div className="rounded-md overflow-hidden border bg-muted">
                  <img 
                    src={imageUrl} 
                    alt="MRI Scan" 
                    className="w-full h-auto object-contain max-h-[500px]"
                    data-testid="img-mri-scan"
                  />
                </div>
              </div>

              <Separator />
            </>
          )}

          <div className="space-y-3">
            <h3 className="font-semibold">Findings</h3>
            <ul className="space-y-2">
              {findings.map((finding, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm" data-testid={`text-finding-${index}`}>
                    {finding}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <Separator />

          <div className="space-y-3">
            <h3 className="font-semibold">Diagnosis</h3>
            <div className="p-4 bg-muted rounded-md">
              <p className="text-sm" data-testid="text-diagnosis">{diagnosis}</p>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <h3 className="font-semibold">Recommendations</h3>
            <ul className="space-y-2">
              {recommendations.map((rec, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm" data-testid={`text-recommendation-${index}`}>
                    {rec}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Reviewed by</p>
              <p className="font-medium" data-testid="text-radiologist-name">
                Dr. {radiologistName}
              </p>
              <Badge variant="secondary">Board Certified Radiologist</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
