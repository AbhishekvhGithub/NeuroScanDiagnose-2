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
  tumorLocation?: string;
  tumorSize?: string;
  features?: {
    texture: number;
    shape: number;
    intensity: number;
  };
}

export function MRIViewer({ 
  imageUrl, 
  tumorDetected = false, 
  showOverlay = false,
  tumorLocation,
  tumorSize,
  features
}: MRIViewerProps) {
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

  const getOverlayPosition = () => {
    if (!tumorLocation) return { top: '33%', left: '50%' };
    
    const location = tumorLocation.toLowerCase();
    let top = '40%';
    let left = '50%';
    
    if (location.includes('right')) {
      left = '60%';
    } else if (location.includes('left')) {
      left = '40%';
    }
    
    if (location.includes('frontal')) {
      top = '30%';
    } else if (location.includes('temporal')) {
      top = '45%';
    } else if (location.includes('occipital')) {
      top = '50%';
    } else if (location.includes('parietal')) {
      top = '35%';
    }
    
    return { top, left };
  };

  const overlayPosition = getOverlayPosition();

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
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ 
                top: overlayPosition.top, 
                left: overlayPosition.left 
              }}
              data-testid="overlay-tumor"
            >
              <div className="relative">
                <div className="w-28 h-28 border-4 border-destructive rounded-full bg-destructive/20 animate-pulse" />
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
                  <Badge variant="destructive" className="text-xs font-semibold shadow-lg">
                    Tumor Location
                  </Badge>
                </div>
                {tumorSize && (
                  <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
                    <Badge variant="outline" className="bg-background/90 text-xs shadow-lg">
                      Size: {tumorSize}
                    </Badge>
                  </div>
                )}
                {features && (
                  <div className="absolute -right-32 top-0 space-y-1">
                    <div className="bg-background/90 border border-border rounded-md p-2 text-xs shadow-lg">
                      <div className="font-semibold mb-1 text-foreground">Features:</div>
                      <div className="space-y-0.5 text-muted-foreground">
                        <div>Texture: <span className="font-mono text-foreground">{features.texture || 0}%</span></div>
                        <div>Shape: <span className="font-mono text-foreground">{features.shape || 0}%</span></div>
                        <div>Intensity: <span className="font-mono text-foreground">{features.intensity || 0}%</span></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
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
