import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ZoomIn, ZoomOut, Move, Ruler, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface MRIViewerProps {
  imageUrl: string;
  tumorDetected?: boolean;
  showOverlay?: boolean;
}

export function MRIViewer({ imageUrl, tumorDetected = false, showOverlay = false }: MRIViewerProps) {
  const [zoom, setZoom] = useState(100);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [activeTool, setActiveTool] = useState<string | null>(null);

  const resetControls = () => {
    setZoom(100);
    setBrightness(100);
    setContrast(100);
    setActiveTool(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button
            size="icon"
            variant={activeTool === "zoom-in" ? "default" : "outline"}
            onClick={() => setActiveTool("zoom-in")}
            data-testid="button-zoom-in"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant={activeTool === "zoom-out" ? "default" : "outline"}
            onClick={() => setActiveTool("zoom-out")}
            data-testid="button-zoom-out"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant={activeTool === "pan" ? "default" : "outline"}
            onClick={() => setActiveTool("pan")}
            data-testid="button-pan"
          >
            <Move className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant={activeTool === "measure" ? "default" : "outline"}
            onClick={() => setActiveTool("measure")}
            data-testid="button-measure"
          >
            <Ruler className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="outline"
            onClick={resetControls}
            data-testid="button-reset"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
        {tumorDetected && (
          <Badge variant="destructive">Tumor Detected</Badge>
        )}
      </div>

      <Card className="relative overflow-hidden bg-black aspect-square">
        <div className="absolute inset-0 flex items-center justify-center">
          <img
            src={imageUrl}
            alt="MRI Scan"
            className="max-w-full max-h-full object-contain"
            style={{
              transform: `scale(${zoom / 100})`,
              filter: `brightness(${brightness}%) contrast(${contrast}%)`,
            }}
            data-testid="img-mri-scan"
          />
          {showOverlay && tumorDetected && (
            <div
              className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 border-4 border-destructive rounded-full bg-destructive/20"
              data-testid="overlay-tumor"
            />
          )}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Zoom: {zoom}%</label>
          <Slider
            value={[zoom]}
            onValueChange={(value) => setZoom(value[0])}
            min={50}
            max={200}
            step={10}
            data-testid="slider-zoom"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Brightness: {brightness}%</label>
          <Slider
            value={[brightness]}
            onValueChange={(value) => setBrightness(value[0])}
            min={50}
            max={150}
            step={5}
            data-testid="slider-brightness"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Contrast: {contrast}%</label>
          <Slider
            value={[contrast]}
            onValueChange={(value) => setContrast(value[0])}
            min={50}
            max={150}
            step={5}
            data-testid="slider-contrast"
          />
        </div>
      </div>
    </div>
  );
}
