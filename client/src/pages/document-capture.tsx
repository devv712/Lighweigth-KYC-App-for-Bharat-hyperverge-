import { useState, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { KycHeader } from "@/components/kyc-header";
import { ProgressBar } from "@/components/progress-bar";
import { useLanguage } from "@/components/language-provider";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useCamera } from "@/hooks/use-camera";

const documentLabels = {
  aadhaar: { hi: "आधार कार्ड", en: "Aadhaar Card" },
  pan: { hi: "पैन कार्ड", en: "PAN Card" },
  license: { hi: "ड्राइविंग लाइसेंस", en: "Driving License" },
  voter_id: { hi: "वोटर आईडी", en: "Voter ID" }
};

export default function DocumentCapture() {
  const { documentType } = useParams();
  const [, setLocation] = useLocation();
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();
  const { toast } = useToast();
  const { videoRef, canvasRef, capturePhoto, isStreamActive, error: cameraError, startCamera } = useCamera();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const sessionId = localStorage.getItem("kyc-session-id");
      if (!sessionId) throw new Error("No session ID found");

      const formData = new FormData();
      formData.append("document", file);
      formData.append("documentType", documentType!);

      const response = await fetch(`/api/kyc/${sessionId}/document`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        localStorage.setItem("kyc-document-data", JSON.stringify(data.document));
        toast({
          title: "दस्तावेज़ अपलोड हो गया | Document Uploaded",
          description: "सफलतापूर्वक सत्यापित | Successfully verified",
        });
        setTimeout(() => {
          setLocation("/face");
        }, 1000);
      }
    },
    onError: (error) => {
      toast({
        title: "अपलोड में त्रुटि | Upload Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleCapturePhoto = async () => {
    try {
      const imageBlob = await capturePhoto();
      if (imageBlob) {
        const file = new File([imageBlob], `${documentType}-${Date.now()}.jpg`, { type: "image/jpeg" });
        setCapturedImage(URL.createObjectURL(imageBlob));
        uploadMutation.mutate(file);
      }
    } catch (error) {
      toast({
        title: "कैप्चर में त्रुटि | Capture Error",
        description: "फोटो लेने में समस्या | Problem taking photo",
        variant: "destructive",
      });
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setCapturedImage(URL.createObjectURL(file));
      uploadMutation.mutate(file);
    }
  };

  const handleBack = () => {
    setLocation("/documents");
  };

  const documentLabel = documentLabels[documentType as keyof typeof documentLabels];

  return (
    <>
      <KycHeader />
      <main className="max-w-md mx-auto min-h-screen bg-background pb-20">
        <ProgressBar currentStep={2} totalSteps={3} onBack={handleBack} />

        <div className="px-6">
          <h2 className="text-xl font-bold text-foreground text-center mb-2">
            {documentLabel?.hi} {t("take_photo")}
          </h2>
          <p className="text-muted-foreground text-center mb-6 text-sm">
            {t("take_photo")} {documentLabel?.en}
          </p>

          {/* Camera Container */}
          <Card className="relative rounded-2xl overflow-hidden shadow-lg mb-4">
            <div className="aspect-[4/3] bg-gradient-to-br from-muted to-border flex items-center justify-center relative camera-preview">
              {isStreamActive ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  <canvas ref={canvasRef} className="hidden" />
                </>
              ) : capturedImage ? (
                <img src={capturedImage} alt="Captured document" className="w-full h-full object-cover" />
              ) : cameraError ? (
                <div className="text-center text-muted-foreground p-4">
                  <span className="material-icons text-6xl mb-2 block">camera_off</span>
                  <p className="text-sm mb-4">{cameraError}</p>
                  <Button onClick={startCamera} variant="outline" size="sm">
                    <span className="material-icons mr-2">refresh</span>
                    Try Again
                  </Button>
                </div>
              ) : (
                <div className="text-center text-muted-foreground">
                  <span className="material-icons text-6xl mb-2 block animate-spin">camera_alt</span>
                  <p className="text-sm">कैमरा लोड हो रहा है... | Loading camera...</p>
                </div>
              )}
              
              {/* Document Frame Overlay */}
              <div className="document-frame-overlay">
                <div className="text-center text-white">
                  <span className="material-icons text-3xl mb-2 block">credit_card</span>
                  <p className="text-sm font-medium">कार्ड को फ्रेम में रखें</p>
                  <p className="text-xs">Place card in frame</p>
                </div>
              </div>

              {/* Corner guides */}
              <div className="absolute top-4 left-4 w-6 h-6 border-l-4 border-t-4 border-secondary rounded-tl-lg"></div>
              <div className="absolute top-4 right-4 w-6 h-6 border-r-4 border-t-4 border-secondary rounded-tr-lg"></div>
              <div className="absolute bottom-4 left-4 w-6 h-6 border-l-4 border-b-4 border-secondary rounded-bl-lg"></div>
              <div className="absolute bottom-4 right-4 w-6 h-6 border-r-4 border-b-4 border-secondary rounded-br-lg"></div>

              {/* Loading overlay */}
              {uploadMutation.isPending && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <div className="bg-white rounded-lg p-4 text-center">
                    <span className="material-icons text-primary animate-spin text-2xl mb-2 block">sync</span>
                    <p className="text-sm font-medium">अपलोड हो रहा है... | Uploading...</p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Instructions */}
          <Card className="p-4 mb-6">
            <h3 className="font-semibold text-foreground mb-3 flex items-center">
              <span className="material-icons text-primary mr-2">lightbulb</span>
              फोटो के लिए सुझाव | Photo Tips
            </h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-success rounded-full"></span>
                <span>अच्छी रोशनी में फोटो लें | Take photo in good light</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-success rounded-full"></span>
                <span>कार्ड को सीधा रखें | Keep card straight</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-success rounded-full"></span>
                <span>टेक्स्ट साफ दिखना चाहिए | Text should be clear</span>
              </div>
            </div>
          </Card>

          {/* Capture Controls */}
          <div className="flex items-center justify-center space-x-6">
            {/* Flash Toggle */}
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsFlashOn(!isFlashOn)}
              className="p-3 rounded-full"
              data-testid="button-flash-toggle"
            >
              <span className="material-icons text-foreground">
                {isFlashOn ? "flash_on" : "flash_off"}
              </span>
            </Button>
            
            {/* Capture Button */}
            <Button
              onClick={handleCapturePhoto}
              disabled={!isStreamActive || uploadMutation.isPending}
              className="w-16 h-16 bg-primary rounded-full flex items-center justify-center shadow-lg hover:shadow-xl"
              data-testid="button-capture-photo"
            >
              {uploadMutation.isPending ? (
                <span className="material-icons text-primary-foreground text-2xl animate-spin">sync</span>
              ) : capturedImage ? (
                <span className="material-icons text-primary-foreground text-2xl">check</span>
              ) : (
                <span className="material-icons text-primary-foreground text-2xl">camera</span>
              )}
            </Button>
            
            {/* Gallery */}
            <Button
              variant="outline"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              className="p-3 rounded-full"
              data-testid="button-gallery-select"
            >
              <span className="material-icons text-foreground">photo_library</span>
            </Button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      </main>
    </>
  );
}
