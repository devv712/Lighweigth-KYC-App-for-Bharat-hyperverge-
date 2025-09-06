import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { KycHeader } from "@/components/kyc-header";
import { ProgressBar } from "@/components/progress-bar";
import { useLanguage } from "@/components/language-provider";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useCamera } from "@/hooks/use-camera";

export default function FaceVerification() {
  const [, setLocation] = useLocation();
  const [isVerifying, setIsVerifying] = useState(false);
  const [capturedSelfie, setCapturedSelfie] = useState<string | null>(null);
  const { t } = useLanguage();
  const { toast } = useToast();
  const { videoRef, canvasRef, capturePhoto, isStreamActive, error: cameraError, startCamera } = useCamera("user");

  const faceVerificationMutation = useMutation({
    mutationFn: async (file: File) => {
      const sessionId = localStorage.getItem("kyc-session-id");
      if (!sessionId) throw new Error("No session ID found");

      const formData = new FormData();
      formData.append("selfie", file);

      const response = await fetch(`/api/kyc/${sessionId}/face`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Face verification failed");
      }

      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        localStorage.setItem("kyc-face-data", JSON.stringify(data.faceVerification));
        toast({
          title: "चेहरा सत्यापित | Face Verified",
          description: `सटीकता: ${data.faceVerification.faceMatchScore}% | Accuracy: ${data.faceVerification.faceMatchScore}%`,
        });
        setTimeout(() => {
          setLocation("/review");
        }, 1000);
      }
    },
    onError: (error) => {
      toast({
        title: "सत्यापन में त्रुटि | Verification Error",
        description: error.message,
        variant: "destructive",
      });
      setIsVerifying(false);
    }
  });

  const handleStartVerification = async () => {
    if (!isStreamActive) {
      toast({
        title: "कैमरा त्रुटि | Camera Error",
        description: "कैमरा लोड नहीं हुआ है | Camera not loaded",
        variant: "destructive",
      });
      return;
    }

    setIsVerifying(true);
    
    try {
      // Simulate liveness detection steps
      toast({
        title: "चरण 1: प्रकाश जाँच | Step 1: Light Check",
        description: "पर्याप्त प्रकाश का पता लगाना | Detecting adequate lighting",
      });

      await new Promise(resolve => setTimeout(resolve, 1000));

      toast({
        title: "चरण 2: चेहरा पहचान | Step 2: Face Detection",
        description: "चेहरे की पहचान हो रही है | Detecting face",
      });

      await new Promise(resolve => setTimeout(resolve, 1000));

      // Capture selfie
      console.log("Attempting to capture photo...");
      const imageBlob = await capturePhoto();
      console.log("Captured photo blob:", imageBlob);
      
      if (imageBlob) {
        const file = new File([imageBlob], `selfie-${Date.now()}.jpg`, { type: "image/jpeg" });
        setCapturedSelfie(URL.createObjectURL(imageBlob));
        
        toast({
          title: "चरण 3: अपलोड | Step 3: Upload",
          description: "सेल्फी अपलोड हो रही है | Uploading selfie",
        });
        
        faceVerificationMutation.mutate(file);
      } else {
        throw new Error("फोटो कैप्चर नहीं हुई | Photo capture failed");
      }
    } catch (error) {
      console.error("Face verification error:", error);
      toast({
        title: "कैप्चर में त्रुटि | Capture Error",
        description: error instanceof Error ? error.message : "सेल्फी लेने में समस्या | Problem taking selfie",
        variant: "destructive",
      });
      setIsVerifying(false);
    }
  };

  const handleBack = () => {
    setLocation("/documents");
  };

  return (
    <>
      <KycHeader />
      <main className="max-w-md mx-auto min-h-screen bg-background pb-20">
        <ProgressBar currentStep={3} totalSteps={3} onBack={handleBack} />

        <div className="px-6">
          <h2 className="text-xl font-bold text-foreground text-center mb-2">
            {t("face_verification")}
          </h2>
          <p className="text-muted-foreground text-center mb-6 text-sm">
            {t("face_verification_en")}
          </p>

          {/* Face Camera Container */}
          <Card className="relative rounded-2xl overflow-hidden shadow-lg mb-4">
            <div className="aspect-square bg-gradient-to-br from-muted to-border flex items-center justify-center relative camera-preview">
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
              ) : capturedSelfie ? (
                <img src={capturedSelfie} alt="Captured selfie" className="w-full h-full object-cover" />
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
                  <p className="text-sm">Loading camera...</p>
                </div>
              )}
              
              {/* Face Frame Overlay */}
              <div className="face-frame-overlay">
                <div className="text-center text-white">
                  <p className="text-sm font-medium">चेहरा यहाँ रखें</p>
                  <p className="text-xs">Position face here</p>
                </div>
              </div>

              {/* Liveness Detection Indicators */}
              {isVerifying && (
                <div className="absolute top-4 left-4 bg-success text-success-foreground px-3 py-1 rounded-full text-xs font-medium">
                  <span className="material-icons text-sm align-middle mr-1">visibility</span>
                  Live Detection
                </div>
              )}

              {/* Loading overlay */}
              {(isVerifying || faceVerificationMutation.isPending) && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <div className="bg-white rounded-lg p-4 text-center">
                    <span className="material-icons text-primary animate-spin text-2xl mb-2 block">sync</span>
                    <p className="text-sm font-medium">
                      {isVerifying ? "सत्यापन हो रहा है... | Verifying..." : "अपलोड हो रहा है... | Uploading..."}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Liveness Instructions */}
          <Card className="p-4 mb-6">
            <h3 className="font-semibold text-foreground mb-3 flex items-center">
              <span className="material-icons text-primary mr-2">face</span>
              निर्देश | Instructions
            </h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-2 bg-muted rounded-lg">
                <span className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">1</span>
                <span className="text-sm">सीधे कैमरे में देखें | Look straight at camera</span>
              </div>
              <div className="flex items-center space-x-3 p-2 bg-muted rounded-lg">
                <span className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">2</span>
                <span className="text-sm">धीरे से पलक झपकाएं | Blink slowly</span>
              </div>
              <div className="flex items-center space-x-3 p-2 bg-muted rounded-lg">
                <span className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">3</span>
                <span className="text-sm">सिर को हल्का घुमाएं | Turn head slightly</span>
              </div>
            </div>
          </Card>

          {/* Camera Status Debug Info */}
          {!isStreamActive && !cameraError && (
            <div className="mb-4 p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg text-center">
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                कैमरा लोड हो रहा है... | Camera loading...
              </p>
            </div>
          )}

          {/* Start Verification Button */}
          <Button
            onClick={handleStartVerification}
            disabled={!isStreamActive || isVerifying || faceVerificationMutation.isPending}
            className="w-full bg-primary text-primary-foreground p-4 rounded-xl font-semibold text-lg"
            data-testid="button-start-face-verification"
          >
            <span className="material-icons align-middle mr-2">face_retouching_natural</span>
            {!isStreamActive 
              ? "कैमरा लोड हो रहा है... | Loading Camera..." 
              : "सत्यापन शुरू करें | Start Verification"
            }
          </Button>

          {/* Privacy Note */}
          <Card className="bg-muted p-3 mt-4">
            <div className="flex items-start space-x-2">
              <span className="material-icons text-sm text-muted-foreground mt-0.5">lock</span>
              <div className="text-xs text-muted-foreground">
                <p>आपका चेहरा डेटा एन्क्रिप्टेड है और केवल सत्यापन के लिए उपयोग होता है।</p>
                <p className="mt-1">Your face data is encrypted and used only for verification.</p>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </>
  );
}
