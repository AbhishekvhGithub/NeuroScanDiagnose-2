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
  doc.text(`Phone: ${scan.patientPhoneNumber}`, 20, 70);
  doc.text(`Address: ${scan.patientAddress}`, 20, 75);
  doc.text(`Hospital: ${scan.hospitalName}`, 20, 80);
  doc.text(`Payment Method: ${scan.paymentMethod.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}`, 20, 85);
  doc.text(`Scan Date: ${new Date(scan.uploadDate).toLocaleDateString()}`, 20, 90);
  
  // Detection Results
  doc.setFontSize(14);
  doc.text("Detection Results", 20, 105);
  doc.setFontSize(10);
  doc.text(`Tumor Detected: ${scan.tumorDetected ? "Yes" : "No"}`, 20, 115);
  
  if (scan.tumorDetected) {
    doc.text(`Classification: ${scan.tumorType || "N/A"}`, 20, 120);
    doc.text(`Confidence: ${scan.confidence || 0}%`, 20, 125);
    doc.text(`Size: ${scan.tumorSize || "N/A"}`, 20, 130);
    doc.text(`Location: ${scan.tumorLocation || "N/A"}`, 20, 135);
  }
  
  // Feature Extraction
  if (scan.analysisData && typeof scan.analysisData === 'object' && 'features' in scan.analysisData) {
    const features = (scan.analysisData as any).features;
    doc.setFontSize(14);
    doc.text("Feature Extraction Analysis", 20, 150);
    doc.setFontSize(10);
    doc.text(`Texture Analysis: ${features.texture || 0}%`, 20, 160);
    doc.text(`Shape & Size Metrics: ${features.shape || 0}%`, 20, 165);
    doc.text(`Intensity Variation: ${features.intensity || 0}%`, 20, 170);
  }
  
  // Preprocessing Information
  doc.setFontSize(14);
  doc.text("Preprocessing Pipeline", 20, 185);
  doc.setFontSize(10);
  doc.text("• Noise removal and image enhancement", 20, 195);
  doc.text("• Skull stripping for focus on brain tissue", 20, 200);
  doc.text("• Image normalization for consistent analysis", 20, 205);
  
  // Security Notice
  doc.setFontSize(14);
  doc.text("Data Security", 20, 220);
  doc.setFontSize(10);
  doc.text("All patient data is encrypted and stored securely.", 20, 230);
  doc.text("Our system follows medical-grade security standards", 20, 235);
  doc.text("to protect sensitive health information.", 20, 240);
  
  // Footer
  doc.setFontSize(8);
  doc.text("This report is confidential and intended for medical professionals only.", 20, 280);
  
  // Generate filename
  const filename = `Report_${scan.patientName.replace(/\s+/g, "_")}_${scan.patientId}.pdf`;
  
  // Save the PDF
  doc.save(filename);
}
