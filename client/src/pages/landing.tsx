import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Upload, FileText, Shield, Zap, CheckCircle2 } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b backdrop-blur-sm bg-background/80 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-gradient-to-br from-blue-500 to-blue-600 text-white">
              <Brain className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">NeuroScan AI</p>
              <p className="text-xs text-muted-foreground">Tumor Detection</p>
            </div>
          </div>
          <Button asChild data-testid="button-login">
            <a href="/api/login">Sign In</a>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4">
        <section className="relative py-20 text-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 dark:from-blue-500/20 dark:via-purple-500/20 dark:to-pink-500/20 blur-3xl"></div>
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl"></div>
          <div className="relative">
            <h1 className="text-5xl font-semibold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent" data-testid="text-hero-title">
              Advanced AI-Powered Brain Tumor Detection
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Upload MRI scans and receive comprehensive diagnostic reports with automated tumor segmentation, 
              classification, and detailed analysis powered by advanced machine learning.
            </p>
            <div className="flex gap-4 justify-center">
              <Button size="lg" asChild data-testid="button-get-started" className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 border-0 text-white">
                <a href="/api/login">Get Started</a>
              </Button>
              <Button size="lg" variant="outline">Learn More</Button>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="grid gap-8 md:grid-cols-3">
            <Card className="relative overflow-hidden group hover-elevate">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent dark:from-blue-500/10"></div>
              <CardHeader>
                <div className="h-12 w-12 rounded-md bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-4 text-white">
                  <Upload className="h-6 w-6" />
                </div>
                <CardTitle>Easy Upload</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Simple drag-and-drop interface for MRI scans. Supports DICOM, JPG, and PNG formats.
                </p>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden group hover-elevate">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent dark:from-purple-500/10"></div>
              <CardHeader>
                <div className="h-12 w-12 rounded-md bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center mb-4 text-white">
                  <Zap className="h-6 w-6" />
                </div>
                <CardTitle>AI Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Advanced CNN and U-Net algorithms for precise tumor detection and segmentation.
                </p>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden group hover-elevate">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent dark:from-green-500/10"></div>
              <CardHeader>
                <div className="h-12 w-12 rounded-md bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center mb-4 text-white">
                  <FileText className="h-6 w-6" />
                </div>
                <CardTitle>Detailed Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Comprehensive diagnostic reports with tumor metrics, visual annotations, and recommendations.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="py-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-semibold mb-4">Complete Detection Pipeline</h2>
            <p className="text-muted-foreground">
              Our system provides end-to-end tumor detection and analysis
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-chart-2" />
                  Preprocessing Module
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Noise removal and image enhancement</li>
                  <li>• Skull stripping for focus on brain tissue</li>
                  <li>• Image normalization for consistent analysis</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-chart-2" />
                  Segmentation Module
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• CNN-based tumor region identification</li>
                  <li>• Precise boundary detection</li>
                  <li>• Visual overlay on original scans</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-chart-2" />
                  Feature Extraction
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Texture analysis for tissue characterization</li>
                  <li>• Shape and size measurements</li>
                  <li>• Intensity variation mapping</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-chart-2" />
                  Classification Module
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Benign vs malignant classification</li>
                  <li>• Tumor type identification</li>
                  <li>• Confidence scoring for each prediction</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="py-16">
          <Card className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-purple-600 dark:from-blue-700 dark:via-blue-800 dark:to-purple-700 border-0 text-white">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-48 -mt-48"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -ml-32 -mb-32"></div>
            <CardContent className="p-12 text-center relative">
              <Shield className="h-16 w-16 mx-auto mb-6" />
              <h2 className="text-3xl font-semibold mb-4">Secure & HIPAA Compliant</h2>
              <p className="text-lg mb-8 opacity-90">
                All patient data is encrypted and stored securely. Our system follows medical-grade 
                security standards to protect sensitive health information.
              </p>
              <Button size="lg" variant="secondary" asChild data-testid="button-cta" className="bg-white text-blue-600 hover:bg-white/90">
                <a href="/api/login">Start Analyzing Scans</a>
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>

      <footer className="border-t mt-20">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
          <p>© 2024 NeuroScan AI. Advanced Brain Tumor Detection System.</p>
        </div>
      </footer>
    </div>
  );
}
