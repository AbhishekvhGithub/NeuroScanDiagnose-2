import jsPDF from "jspdf";
import type { Scan } from "@shared/schema";

export function generatePatientReport(scan: Scan) {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.text("NeuroScan AI - Diagnostic Report", 20, 20);
  
  // Report ID and Date
  doc.setFontSize(10);
  doc.text(`Report ID: RPT-${scan.id}`, 20, 30);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 35);
  
  // Patient Information
  doc.setFontSize(14);
  doc.text("Patient Information", 20, 50);
  doc.setFontSize(10);
  doc.text(`Patient Name: ${scan.patientName}`, 20, 60);
  doc.text(`Patient ID: ${scan.patientId}`, 20, 65);
  doc.text(`Hospital: ${scan.hospitalName}`, 20, 70);
  doc.text(`Scan Date: ${new Date(scan.uploadDate).toLocaleDateString()}`, 20, 75);
  
  // Detection Results
  doc.setFontSize(14);
  doc.text("Detection Results", 20, 90);
  doc.setFontSize(10);
  doc.text(`Tumor Detected: ${scan.tumorDetected ? "Yes" : "No"}`, 20, 100);
  
  if (scan.tumorDetected) {
    doc.text(`Classification: ${scan.tumorType || "N/A"}`, 20, 105);
    doc.text(`Confidence: ${scan.confidence || 0}%`, 20, 110);
    doc.text(`Size: ${scan.tumorSize || "N/A"}`, 20, 115);
    doc.text(`Location: ${scan.tumorLocation || "N/A"}`, 20, 120);
  }
  
  // Feature Extraction
  if (scan.analysisData && typeof scan.analysisData === 'object' && 'features' in scan.analysisData) {
    const features = (scan.analysisData as any).features;
    doc.setFontSize(14);
    doc.text("Feature Extraction Analysis", 20, 135);
    doc.setFontSize(10);
    doc.text(`Texture Analysis: ${features.texture || 0}%`, 20, 145);
    doc.text(`Shape & Size Metrics: ${features.shape || 0}%`, 20, 150);
    doc.text(`Intensity Variation: ${features.intensity || 0}%`, 20, 155);
  }
  
  // Preprocessing Information
  doc.setFontSize(14);
  doc.text("Preprocessing Pipeline", 20, 170);
  doc.setFontSize(10);
  doc.text("• Noise removal and image enhancement", 20, 180);
  doc.text("• Skull stripping for focus on brain tissue", 20, 185);
  doc.text("• Image normalization for consistent analysis", 20, 190);
  
  // Security Notice
  doc.setFontSize(14);
  doc.text("Data Security", 20, 205);
  doc.setFontSize(10);
  doc.text("All patient data is encrypted and stored securely.", 20, 215);
  doc.text("Our system follows medical-grade security standards", 20, 220);
  doc.text("to protect sensitive health information.", 20, 225);
  
  // Footer
  doc.setFontSize(8);
  doc.text("This report is confidential and intended for medical professionals only.", 20, 280);
  
  // Generate filename
  const filename = `Report_${scan.patientName.replace(/\s+/g, "_")}_${scan.patientId}.pdf`;
  
  // Save the PDF
  doc.save(filename);
}
