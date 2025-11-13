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
  Building2, 
  Phone,
  MapPin,
  CreditCard,
  Eye,
  Download,
  AlertCircle,
  CheckCircle
} from "lucide-react";

export default function CasesPage() {
  const [, setLocation] = useLocation();

  const { data: scans, isLoading } = useQuery<Scan[]>({
    queryKey: ['/api/scans'],
  });

  const handleViewCase = (id: string) => {
    setLocation(`/scan/${id}`);
  };

  const handleDownloadReport = (id: string) => {
    setLocation(`/report/${id}`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-muted-foreground">Loading cases...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">Patient Cases</h1>
          <p className="text-muted-foreground">
            View all patient cases with complete details and scan results
          </p>
        </div>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          {scans?.length || 0} Cases
        </Badge>
      </div>

      {!scans || scans.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              No patient cases found. Upload a scan to create a new case.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {scans.map((scan) => (
            <Card key={scan.id} data-testid={`card-case-${scan.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2 mb-2">
                      <User className="h-5 w-5 text-primary" />
                      {scan.patientName}
                    </CardTitle>
                    <CardDescription className="font-mono" data-testid={`text-patient-id-${scan.id}`}>
                      Patient ID: {scan.patientId}
                    </CardDescription>
                  </div>
                  <Badge 
                    variant={scan.status === 'completed' ? 'default' : 'secondary'}
                    data-testid={`badge-status-${scan.id}`}
                  >
                    {scan.status === 'completed' ? (
                      <CheckCircle className="h-3 w-3 mr-1" />
                    ) : (
                      <AlertCircle className="h-3 w-3 mr-1" />
                    )}
                    {scan.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="flex items-start gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">Phone</p>
                      <p className="text-sm text-muted-foreground truncate" data-testid={`text-phone-${scan.id}`}>
                        {scan.patientPhoneNumber}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">Address</p>
                      <p className="text-sm text-muted-foreground truncate" data-testid={`text-address-${scan.id}`}>
                        {scan.patientAddress}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">Hospital</p>
                      <p className="text-sm text-muted-foreground truncate" data-testid={`text-hospital-${scan.id}`}>
                        {scan.hospitalName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <CreditCard className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">Payment</p>
                      <p className="text-sm text-muted-foreground capitalize" data-testid={`text-payment-${scan.id}`}>
                        {scan.paymentMethod.replace('_', ' ')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">Scan Date</p>
                      <p className="text-sm text-muted-foreground" data-testid={`text-date-${scan.id}`}>
                        {format(new Date(scan.uploadDate), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  </div>

                  {scan.tumorDetected !== null && (
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">Detection</p>
                        <p className={`text-sm ${scan.tumorDetected ? 'text-destructive' : 'text-green-600'}`} data-testid={`text-detection-${scan.id}`}>
                          {scan.tumorDetected ? `${scan.tumorType || 'Tumor detected'}` : 'No tumor detected'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => handleViewCase(scan.id)}
                    data-testid={`button-view-${scan.id}`}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Button>
                  {scan.status === 'completed' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadReport(scan.id)}
                      data-testid={`button-report-${scan.id}`}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      View Report
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
