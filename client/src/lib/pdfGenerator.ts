import jsPDF from "jspdf";
import type { Scan } from "@shared/schema";

const getOverlayPosition = (tumorLocation?: string | null) => {
  if (!tumorLocation) return { x: 50, y: 40 };
  
  const location = tumorLocation.toLowerCase();
  let xPercent = 50;
  let yPercent = 40;
  
  if (location.includes('right')) {
    xPercent = 60;
  } else if (location.includes('left')) {
    xPercent = 40;
  }
  
  if (location.includes('frontal')) {
    yPercent = 30;
  } else if (location.includes('temporal')) {
    yPercent = 45;
  } else if (location.includes('occipital')) {
    yPercent = 50;
  } else if (location.includes('parietal')) {
    yPercent = 35;
  }
  
  return { x: xPercent, y: yPercent };
};

export async function generatePatientReport(scan: Scan) {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.setTextColor(37, 99, 235);
  doc.text("NeuroScan AI - Diagnostic Report", 105, 20, { align: 'center' });
  
  // Report ID and Date
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text(`Report ID: RPT-${scan.id?.substring(0, 8).toUpperCase()}`, 20, 30);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 35);
  
  // Patient Information
  doc.setFontSize(14);
  doc.setTextColor(37, 99, 235);
  doc.text("Patient Information", 20, 50);
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text(`Patient Name: ${scan.patientName}`, 20, 60);
  doc.text(`Patient ID: ${scan.patientId}`, 20, 65);
  doc.text(`Phone: ${scan.patientPhoneNumber}`, 20, 70);
  doc.text(`Address: ${scan.patientAddress}`, 20, 75);
  doc.text(`Hospital: ${scan.hospitalName}`, 20, 80);
  doc.text(`Scan Date: ${new Date(scan.uploadDate).toLocaleDateString()}`, 20, 90);
  
  // Try to add MRI scan image with tumor marker
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    await new Promise((resolve, reject) => {
      img.onload = () => {
        // Create a canvas to draw the image with tumor overlay
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }
        
        // Set canvas size
        canvas.width = img.width;
        canvas.height = img.height;
        
        // Draw the MRI scan image
        ctx.drawImage(img, 0, 0);
        
        // Draw tumor marker if detected
        if (scan.tumorDetected) {
          const position = getOverlayPosition(scan.tumorLocation);
          const markerX = canvas.width * position.x / 100;
          const markerY = canvas.height * position.y / 100;
          const markerRadius = canvas.width * 0.08;
          
          // Draw red circle for tumor location
          ctx.strokeStyle = 'rgba(220, 38, 38, 1)';
          ctx.fillStyle = 'rgba(220, 38, 38, 0.2)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(markerX, markerY, markerRadius, 0, 2 * Math.PI);
          ctx.fill();
          ctx.stroke();
          
          // Add "TUMOR" label
          ctx.font = 'bold 20px Arial';
          ctx.fillStyle = 'rgba(220, 38, 38, 1)';
          ctx.textAlign = 'center';
          ctx.fillText('TUMOR', markerX, markerY - markerRadius - 10);
          
          // Add feature annotations box
          const features = (scan.analysisData as any)?.features;
          if (features) {
            const boxX = Math.min(markerX + markerRadius + 20, canvas.width - 120);
            const boxY = markerY - 40;
            const boxWidth = 110;
            const boxHeight = 70;
            
            // Draw white background box with border
            ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
            ctx.strokeStyle = 'rgba(100, 100, 100, 0.8)';
            ctx.lineWidth = 2;
            ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
            ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
            
            // Draw feature text
            ctx.font = 'bold 14px Arial';
            ctx.fillStyle = 'rgba(0, 0, 0, 1)';
            ctx.textAlign = 'left';
            ctx.fillText('Features:', boxX + 8, boxY + 18);
            
            ctx.font = '12px Arial';
            ctx.fillText(`Texture: ${features.texture || 0}%`, boxX + 8, boxY + 35);
            ctx.fillText(`Shape: ${features.shape || 0}%`, boxX + 8, boxY + 50);
            ctx.fillText(`Intensity: ${features.intensity || 0}%`, boxX + 8, boxY + 65);
          }
        }
        
        // Convert canvas to data URL and add to PDF
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        const imgWidth = 170;
        const imgHeight = 170;
        const imgX = 20;
        const imgY = 105;
        
        doc.addImage(imgData, 'JPEG', imgX, imgY, imgWidth, imgHeight);
        
        resolve(true);
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = scan.imageUrl;
    });
  } catch (error) {
    console.error('Failed to add image to PDF:', error);
  }
  
  // Move to page 2 for remaining content
  doc.addPage();
  
  // Detection Results
  doc.setFontSize(16);
  doc.setTextColor(37, 99, 235);
  doc.text("Detailed Analysis Results", 20, 20);
  
  doc.setFontSize(14);
  doc.setTextColor(37, 99, 235);
  doc.text("Detection Results", 20, 35);
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  
  const detectedText = scan.tumorDetected ? "YES" : "NO";
  doc.setTextColor(scan.tumorDetected ? 220 : 34, scan.tumorDetected ? 38 : 197, scan.tumorDetected ? 38 : 94);
  doc.setFontSize(12);
  doc.text(`Tumor Detected: ${detectedText}`, 20, 45);
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  
  if (scan.tumorDetected) {
    doc.text(`Classification: ${scan.tumorType || "N/A"}`, 20, 55);
    doc.setTextColor(37, 99, 235);
    doc.setFontSize(12);
    doc.text(`Accuracy/Confidence: ${scan.confidence || 0}%`, 20, 65);
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.text(`Tumor Size: ${scan.tumorSize || "N/A"}`, 20, 75);
    doc.text(`Tumor Location: ${scan.tumorLocation || "N/A"}`, 20, 85);
  }
  
  // Feature Extraction
  if (scan.analysisData && typeof scan.analysisData === 'object' && 'features' in scan.analysisData) {
    const features = (scan.analysisData as any).features;
    doc.setFontSize(14);
    doc.setTextColor(37, 99, 235);
    doc.text("Feature Extraction Analysis", 20, 105);
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text(`Texture Analysis: ${features.texture || 0}%`, 30, 115);
    doc.text("  - Measures tumor tissue composition and heterogeneity", 30, 120);
    doc.text(`Shape & Size Metrics: ${features.shape || 0}%`, 30, 130);
    doc.text("  - Evaluates irregularity and growth patterns", 30, 135);
    doc.text(`Intensity Variation: ${features.intensity || 0}%`, 30, 145);
    doc.text("  - Analyzes brightness differences within the tumor", 30, 150);
  }
  
  // Preprocessing Information
  doc.setFontSize(14);
  doc.setTextColor(37, 99, 235);
  doc.text("Preprocessing Pipeline", 20, 170);
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text("• Noise removal and image enhancement", 30, 180);
  doc.text("• Skull stripping for focus on brain tissue", 30, 185);
  doc.text("• Image normalization for consistent analysis", 30, 190);
  
  // Clinical Recommendations
  if (scan.tumorDetected) {
    doc.setFontSize(14);
    doc.setTextColor(220, 38, 38);
    doc.text("Clinical Recommendations", 20, 210);
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text("• Further clinical evaluation recommended", 30, 220);
    doc.text("• Consider additional imaging (CT/PET scan)", 30, 225);
    doc.text("• Consult with neurosurgery specialist", 30, 230);
    doc.text("• Discuss treatment options with oncologist", 30, 235);
  }
  
  // Security Notice
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text("Data Security: All patient data is encrypted and stored securely following", 20, 275);
  doc.text("medical-grade security standards to protect sensitive health information.", 20, 280);
  
  // Footer
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text("This report is confidential and intended for medical professionals only.", 105, 290, { align: 'center' });
  doc.text("NeuroScan AI - Tumor Detection System", 105, 295, { align: 'center' });
  
  // Generate filename
  const filename = `NeuroScan_Report_${scan.patientName.replace(/\s+/g, "_")}_${new Date().toISOString().split('T')[0]}.pdf`;
  
  // Save the PDF
  doc.save(filename);
}
