import jsPDF from "jspdf";
import path from "path";
import fs from "fs/promises";
import type { Scan } from "@shared/schema";

function getOverlayPosition(location: string | null): { x: number; y: number } {
  if (!location) return { x: 50, y: 50 };
  
  const locationMap: Record<string, { x: number; y: number }> = {
    "frontal lobe": { x: 50, y: 35 },
    "parietal lobe": { x: 50, y: 30 },
    "temporal lobe": { x: 40, y: 55 },
    "occipital lobe": { x: 50, y: 25 },
    "cerebellum": { x: 50, y: 70 },
    "brainstem": { x: 50, y: 75 },
  };

  return locationMap[location.toLowerCase()] || { x: 50, y: 50 };
}

export async function generatePDFReport(scan: Scan): Promise<{ buffer: Buffer; filename: string }> {
  const doc = new jsPDF();
  
  doc.setFontSize(20);
  doc.setTextColor(37, 99, 235);
  doc.text("NeuroScan AI - Diagnostic Report", 105, 20, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text(`Report ID: RPT-${scan.id?.substring(0, 8).toUpperCase()}`, 20, 30);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 35);
  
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
  
  doc.setFontSize(14);
  doc.setTextColor(37, 99, 235);
  doc.text("Analysis Results", 20, 110);
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  
  if (scan.tumorDetected) {
    doc.setTextColor(220, 38, 38);
    doc.text("Status: TUMOR DETECTED", 20, 120);
    doc.setTextColor(0, 0, 0);
    doc.text(`Type: ${scan.tumorType || "Unknown"}`, 20, 127);
    doc.text(`Location: ${scan.tumorLocation || "Not specified"}`, 20, 134);
    doc.text(`Size: ${scan.tumorSize || "Not specified"}`, 20, 141);
    doc.text(`Confidence: ${scan.confidence || 0}%`, 20, 148);
  } else {
    doc.setTextColor(34, 197, 94);
    doc.text("Status: NO TUMOR DETECTED", 20, 120);
    doc.setTextColor(0, 0, 0);
    doc.text("The scan shows no signs of tumor presence.", 20, 127);
  }
  
  doc.setFontSize(14);
  doc.setTextColor(37, 99, 235);
  doc.text("Clinical Findings", 20, 165);
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  
  if (scan.tumorDetected) {
    const findings = [
      `${scan.tumorType || "Tumor"} identified in ${scan.tumorLocation || "the brain"}`,
      `Lesion size: ${scan.tumorSize || "Not specified"}`,
      `Detection confidence: ${scan.confidence || 0}%`,
      "Recommend immediate consultation with oncology specialist",
      "Follow-up imaging suggested within 2-4 weeks"
    ];
    findings.forEach((finding, index) => {
      doc.text(`${index + 1}. ${finding}`, 20, 175 + (index * 7));
    });
  } else {
    const findings = [
      "No tumor detected in the scan",
      "Brain tissue appears normal",
      "No abnormal masses or lesions observed",
      "Routine follow-up recommended as per standard protocol"
    ];
    findings.forEach((finding, index) => {
      doc.text(`${index + 1}. ${finding}`, 20, 175 + (index * 7));
    });
  }
  
  doc.setFontSize(14);
  doc.setTextColor(37, 99, 235);
  doc.text("Recommendations", 20, 220);
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  
  if (scan.tumorDetected) {
    const recommendations = [
      "Immediate referral to neurosurgery department",
      "Additional MRI with contrast for detailed assessment",
      "Biopsy recommended for definitive diagnosis",
      "Initiate pre-operative counseling",
    ];
    recommendations.forEach((rec, index) => {
      doc.text(`${index + 1}. ${rec}`, 20, 230 + (index * 7));
    });
  } else {
    const recommendations = [
      "Continue routine monitoring",
      "Annual follow-up scan recommended",
      "Report any new symptoms immediately",
      "Maintain healthy lifestyle practices",
    ];
    recommendations.forEach((rec, index) => {
      doc.text(`${index + 1}. ${rec}`, 20, 230 + (index * 7));
    });
  }
  
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text("This report is confidential and intended for medical professionals only.", 105, 290, { align: 'center' });
  doc.text("NeuroScan AI - Tumor Detection System", 105, 295, { align: 'center' });
  
  const filename = `NeuroScan_Report_${scan.patientName.replace(/\s+/g, "_")}_v${Date.now()}.pdf`;
  const buffer = Buffer.from(doc.output('arraybuffer'));
  
  return { buffer, filename };
}

export async function savePDFToFile(scanId: string, buffer: Buffer, filename: string): Promise<string> {
  const reportsDir = path.join(process.cwd(), 'reports', scanId);
  await fs.mkdir(reportsDir, { recursive: true });
  
  const filePath = path.join(reportsDir, filename);
  await fs.writeFile(filePath, buffer);
  
  return `reports/${scanId}/${filename}`;
}
