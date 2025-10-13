import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Brain, Activity, Maximize2, MapPin } from "lucide-react";

interface AnalysisResultsProps {
  tumorDetected: boolean;
  tumorType?: string;
  confidence?: number;
  tumorSize?: string;
  tumorLocation?: string;
  features?: {
    texture: number;
    shape: number;
    intensity: number;
  };
}

export function AnalysisResults({
  tumorDetected,
  tumorType,
  confidence = 0,
  tumorSize,
  tumorLocation,
  features,
}: AnalysisResultsProps) {
  const isMalignant = tumorType?.toLowerCase().includes("malignant");

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            Detection Results
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Tumor Detected:</span>
            <Badge variant={tumorDetected ? "destructive" : "secondary"} data-testid="badge-tumor-status">
              {tumorDetected ? "Yes" : "No"}
            </Badge>
          </div>

          {tumorDetected && tumorType && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Classification:</span>
                <Badge variant={isMalignant ? "destructive" : "secondary"} data-testid="badge-tumor-type">
                  {tumorType}
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Confidence:</span>
                  <span className="text-sm font-mono" data-testid="text-confidence">
                    {confidence}%
                  </span>
                </div>
                <Progress value={confidence} data-testid="progress-confidence" />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {tumorDetected && (tumorSize || tumorLocation) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Tumor Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {tumorSize && (
              <div className="flex items-center gap-3">
                <Maximize2 className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Size</p>
                  <p className="text-sm text-muted-foreground font-mono" data-testid="text-tumor-size">
                    {tumorSize}
                  </p>
                </div>
              </div>
            )}

            {tumorLocation && (
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Location</p>
                  <p className="text-sm text-muted-foreground" data-testid="text-tumor-location">
                    {tumorLocation}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {features && (
        <Card>
          <CardHeader>
            <CardTitle>Feature Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Texture Score</span>
                <span className="font-mono" data-testid="text-texture-score">{features.texture}%</span>
              </div>
              <Progress value={features.texture} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Shape Irregularity</span>
                <span className="font-mono" data-testid="text-shape-score">{features.shape}%</span>
              </div>
              <Progress value={features.shape} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Intensity Variation</span>
                <span className="font-mono" data-testid="text-intensity-score">{features.intensity}%</span>
              </div>
              <Progress value={features.intensity} />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
