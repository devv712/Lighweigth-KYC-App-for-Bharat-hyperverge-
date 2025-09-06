import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { KycHeader } from "@/components/kyc-header";
import { useLanguage } from "@/components/language-provider";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function ReviewSubmission() {
  const [, setLocation] = useLocation();
  const [isConsentGiven, setIsConsentGiven] = useState(true);
  const [documentData, setDocumentData] = useState<any>(null);
  const [faceData, setFaceData] = useState<any>(null);
  const { t } = useLanguage();
  const { toast } = useToast();

  useEffect(() => {
    const docData = localStorage.getItem("kyc-document-data");
    const faceData = localStorage.getItem("kyc-face-data");
    
    if (docData) setDocumentData(JSON.parse(docData));
    if (faceData) setFaceData(JSON.parse(faceData));
  }, []);

  const submitMutation = useMutation({
    mutationFn: async () => {
      const sessionId = localStorage.getItem("kyc-session-id");
      if (!sessionId) throw new Error("No session ID found");

      const response = await apiRequest("POST", `/api/kyc/${sessionId}/submit`, {
        consent: isConsentGiven
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        localStorage.setItem("kyc-reference-id", data.referenceId);
        toast({
          title: "KYC जमा हो गया | KYC Submitted",
          description: `संदर्भ आईडी: ${data.referenceId} | Reference ID: ${data.referenceId}`,
        });
        setTimeout(() => {
          setLocation("/success");
        }, 1000);
      }
    },
    onError: (error) => {
      toast({
        title: "जमा करने में त्रुटि | Submission Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleSubmit = () => {
    if (!isConsentGiven) {
      toast({
        title: "सहमति आवश्यक | Consent Required",
        description: "कृपया नियम व शर्तों से सहमति दें | Please agree to terms and conditions",
        variant: "destructive",
      });
      return;
    }
    submitMutation.mutate();
  };

  const handleBack = () => {
    setLocation("/face");
  };

  const documentTypeLabels = {
    aadhaar: { hi: "आधार कार्ड", en: "Aadhaar Card" },
    pan: { hi: "पैन कार्ड", en: "PAN Card" },
    license: { hi: "ड्राइविंग लाइसेंस", en: "Driving License" },
    voter_id: { hi: "वोटर आईडी", en: "Voter ID" }
  };

  return (
    <>
      <KycHeader />
      <main className="max-w-md mx-auto min-h-screen bg-background pb-20">
        <div className="p-6 space-y-6">
          <h2 className="text-xl font-bold text-foreground text-center">
            {t("review_details")} | {t("review_details_en")}
          </h2>

          {/* Document Preview */}
          <Card className="p-4 space-y-4">
            <h3 className="font-semibold text-foreground">अपलोड किए गए दस्तावेज़ | Uploaded Documents</h3>
            
            {documentData && (
              <div className="flex items-center space-x-3 p-3 bg-muted rounded-lg">
                <span className="material-icons text-success">check_circle</span>
                <div className="flex-1">
                  <p className="font-medium text-foreground">
                    {documentTypeLabels[documentData.documentType as keyof typeof documentTypeLabels]?.hi} | {documentTypeLabels[documentData.documentType as keyof typeof documentTypeLabels]?.en}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {documentData.ocrData?.documentNumber}
                  </p>
                </div>
                <Button variant="ghost" size="sm" data-testid="button-edit-document">
                  <span className="material-icons">edit</span>
                </Button>
              </div>
            )}

            {faceData && (
              <div className="flex items-center space-x-3 p-3 bg-muted rounded-lg">
                <span className="material-icons text-success">check_circle</span>
                <div className="flex-1">
                  <p className="font-medium text-foreground">चेहरा सत्यापन | Face Verification</p>
                  <p className="text-sm text-muted-foreground">
                    सत्यापित ({faceData.faceMatchScore}%) | Verified ({faceData.faceMatchScore}%)
                  </p>
                </div>
                <Button variant="ghost" size="sm" data-testid="button-edit-face">
                  <span className="material-icons">edit</span>
                </Button>
              </div>
            )}
          </Card>

          {/* Personal Information */}
          {documentData?.ocrData && (
            <Card className="p-4 space-y-3">
              <h3 className="font-semibold text-foreground">निकाली गई जानकारी | Extracted Information</h3>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">नाम | Name:</span>
                  <span className="font-medium" data-testid="text-extracted-name">
                    {documentData.ocrData.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">जन्म तिथि | DOB:</span>
                  <span className="font-medium" data-testid="text-extracted-dob">
                    {documentData.ocrData.dateOfBirth}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">लिंग | Gender:</span>
                  <span className="font-medium" data-testid="text-extracted-gender">
                    {documentData.ocrData.gender}
                  </span>
                </div>
              </div>
            </Card>
          )}

          {/* Consent */}
          <Card className="p-4">
            <div className="flex items-start space-x-3">
              <Checkbox
                checked={isConsentGiven}
                onCheckedChange={(checked) => setIsConsentGiven(checked as boolean)}
                className="mt-1"
                data-testid="checkbox-consent"
              />
              <div className="text-sm">
                <p className="font-medium text-foreground">मैं सहमत हूँ | I agree</p>
                <p className="text-muted-foreground mt-1">
                  नियम व शर्तों और गोपनीयता नीति से सहमत हूँ। मेरी जानकारी का उपयोग केवल सत्यापन के लिए होगा।
                </p>
                <p className="text-muted-foreground mt-1 text-xs">
                  I agree to terms & conditions and privacy policy. My information will be used only for verification.
                </p>
              </div>
            </div>
          </Card>

          {/* Submit Button */}
          <Button
            onClick={handleSubmit}
            disabled={!isConsentGiven || submitMutation.isPending}
            className="w-full bg-success text-success-foreground p-4 rounded-xl font-semibold text-lg hover:bg-success/90"
            data-testid="button-submit-kyc"
          >
            {submitMutation.isPending ? (
              <>
                <span className="material-icons align-middle mr-2 animate-spin">sync</span>
                जमा हो रहा है... | Submitting...
              </>
            ) : (
              <>
                <span className="material-icons align-middle mr-2">send</span>
                जमा करें | Submit KYC
              </>
            )}
          </Button>
        </div>
      </main>
    </>
  );
}
