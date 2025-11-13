import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";

interface TumorVisualizationProps {
  imageUrl: string;
  tumorDetected: boolean;
  tumorType?: string;
  tumorLocation?: string;
  tumorSize?: string;
  confidence?: number;
}

export function TumorVisualization({
  imageUrl,
  tumorDetected,
  tumorType,
  tumorLocation,
  tumorSize,
  confidence,
}: TumorVisualizationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const image = imageRef.current;
    const canvas = canvasRef.current;
    
    if (!image || !canvas) return;

    const handleImageLoad = () => {
      const displayWidth = image.clientWidth;
      const displayHeight = image.clientHeight;
      
      setImageDimensions({ width: displayWidth, height: displayHeight });
      
      canvas.width = displayWidth;
      canvas.height = displayHeight;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, displayWidth, displayHeight);

      if (tumorDetected) {
        // Draw tumor location based on the location string
        const locations = parseTumorLocation(tumorLocation);
        
        locations.forEach((location) => {
          // Draw bounding box
          ctx.strokeStyle = '#ef4444'; // red color
          ctx.lineWidth = 3;
          ctx.setLineDash([5, 5]);
          ctx.strokeRect(location.x, location.y, location.width, location.height);
          
          // Draw semi-transparent overlay
          ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
          ctx.fillRect(location.x, location.y, location.width, location.height);
          
          // Draw corner markers
          const markerSize = 15;
          ctx.setLineDash([]);
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 3;
          
          // Top-left corner
          ctx.beginPath();
          ctx.moveTo(location.x, location.y + markerSize);
          ctx.lineTo(location.x, location.y);
          ctx.lineTo(location.x + markerSize, location.y);
          ctx.stroke();
          
          // Top-right corner
          ctx.beginPath();
          ctx.moveTo(location.x + location.width - markerSize, location.y);
          ctx.lineTo(location.x + location.width, location.y);
          ctx.lineTo(location.x + location.width, location.y + markerSize);
          ctx.stroke();
          
          // Bottom-left corner
          ctx.beginPath();
          ctx.moveTo(location.x, location.y + location.height - markerSize);
          ctx.lineTo(location.x, location.y + location.height);
          ctx.lineTo(location.x + markerSize, location.y + location.height);
          ctx.stroke();
          
          // Bottom-right corner
          ctx.beginPath();
          ctx.moveTo(location.x + location.width - markerSize, location.y + location.height);
          ctx.lineTo(location.x + location.width, location.y + location.height);
          ctx.lineTo(location.x + location.width, location.y + location.height - markerSize);
          ctx.stroke();
        });
      }
    };

    if (image.complete) {
      handleImageLoad();
    }

    image.addEventListener('load', handleImageLoad);
    window.addEventListener('resize', handleImageLoad);

    return () => {
      image.removeEventListener('load', handleImageLoad);
      window.removeEventListener('resize', handleImageLoad);
    };
  }, [imageUrl, tumorDetected, tumorLocation]);

  // Parse tumor location string and generate bounding box coordinates
  const parseTumorLocation = (location?: string) => {
    if (!location) {
      // Default location if none specified
      return [{
        x: imageDimensions.width * 0.3,
        y: imageDimensions.height * 0.25,
        width: imageDimensions.width * 0.4,
        height: imageDimensions.height * 0.35,
      }];
    }

    const locations = [];
    const lowerLocation = location.toLowerCase();

    // Map common brain regions to approximate locations
    if (lowerLocation.includes('frontal')) {
      locations.push({
        x: imageDimensions.width * 0.35,
        y: imageDimensions.height * 0.15,
        width: imageDimensions.width * 0.3,
        height: imageDimensions.height * 0.25,
      });
    } else if (lowerLocation.includes('temporal')) {
      locations.push({
        x: imageDimensions.width * 0.2,
        y: imageDimensions.height * 0.35,
        width: imageDimensions.width * 0.25,
        height: imageDimensions.height * 0.3,
      });
    } else if (lowerLocation.includes('parietal')) {
      locations.push({
        x: imageDimensions.width * 0.4,
        y: imageDimensions.height * 0.2,
        width: imageDimensions.width * 0.3,
        height: imageDimensions.height * 0.3,
      });
    } else if (lowerLocation.includes('occipital')) {
      locations.push({
        x: imageDimensions.width * 0.5,
        y: imageDimensions.height * 0.25,
        width: imageDimensions.width * 0.25,
        height: imageDimensions.height * 0.3,
      });
    } else if (lowerLocation.includes('cerebellum')) {
      locations.push({
        x: imageDimensions.width * 0.35,
        y: imageDimensions.height * 0.6,
        width: imageDimensions.width * 0.3,
        height: imageDimensions.height * 0.25,
      });
    } else if (lowerLocation.includes('brain stem')) {
      locations.push({
        x: imageDimensions.width * 0.42,
        y: imageDimensions.height * 0.55,
        width: imageDimensions.width * 0.16,
        height: imageDimensions.height * 0.3,
      });
    } else {
      // Default central location
      locations.push({
        x: imageDimensions.width * 0.3,
        y: imageDimensions.height * 0.25,
        width: imageDimensions.width * 0.4,
        height: imageDimensions.height * 0.35,
      });
    }

    return locations;
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">MRI Scan Image with Tumor Detection</h3>
        {tumorDetected && confidence && (
          <Badge variant="destructive" className="text-xs" data-testid="badge-detection-confidence">
            Confidence: {confidence}%
          </Badge>
        )}
      </div>
      
      <div className="relative rounded-md overflow-hidden border bg-muted">
        <img 
          ref={imageRef}
          src={imageUrl} 
          alt="MRI Scan" 
          className="w-full h-auto object-contain max-h-[500px]"
          data-testid="img-mri-scan"
        />
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 pointer-events-none"
          style={{ width: '100%', height: '100%' }}
          data-testid="canvas-tumor-overlay"
        />
      </div>

      {tumorDetected && (
        <div className="grid grid-cols-2 gap-3 p-4 bg-destructive/10 border border-destructive/20 rounded-md">
          {tumorType && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Tumor Type</p>
              <p className="text-sm font-medium" data-testid="text-tumor-type">{tumorType}</p>
            </div>
          )}
          {tumorLocation && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Location</p>
              <p className="text-sm font-medium" data-testid="text-tumor-location">{tumorLocation}</p>
            </div>
          )}
          {tumorSize && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Size</p>
              <p className="text-sm font-medium" data-testid="text-tumor-size">{tumorSize}</p>
            </div>
          )}
          {confidence && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Detection Confidence</p>
              <p className="text-sm font-medium" data-testid="text-tumor-confidence">{confidence}%</p>
            </div>
          )}
        </div>
      )}
      
      {!tumorDetected && (
        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-md">
          <p className="text-sm text-green-700 dark:text-green-400" data-testid="text-no-tumor">
            No tumor detected in this scan
          </p>
        </div>
      )}
    </div>
  );
}
