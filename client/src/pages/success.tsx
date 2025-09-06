import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { KycHeader } from "@/components/kyc-header";
import { useLanguage } from "@/components/language-provider";

export default function Success() {
  const [, setLocation] = useLocation();
  const [referenceId, setReferenceId] = useState<string>("");
  const [currentTime, setCurrentTime] = useState<string>("");
  const { t } = useLanguage();

  useEffect(() => {
    const refId = localStorage.getItem("kyc-reference-id");
    if (refId) setReferenceId(refId);
    
    const now = new Date();
    setCurrentTime(now.toLocaleString('hi-IN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }));
  }, []);

  const handleDownloadReport = () => {
    const reportData = {
      referenceId,
      timestamp: currentTime,
      status: "Verified",
      documents: JSON.parse(localStorage.getItem("kyc-document-data") || "{}"),
      faceVerification: JSON.parse(localStorage.getItem("kyc-face-data") || "{}")
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `KYC_Report_${referenceId}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReturnToApp = () => {
    localStorage.removeItem("kyc-session-id");
    localStorage.removeItem("kyc-id");
    localStorage.removeItem("kyc-document-data");
    localStorage.removeItem("kyc-face-data");
    localStorage.removeItem("kyc-reference-id");
    setLocation("/");
  };

  return (
    <>
      <KycHeader />
      <main className="max-w-md mx-auto min-h-screen bg-background pb-20">
        <div className="p-6 space-y-6 text-center">
          {/* Success Animation */}
          <div className="py-8">
            <div className="w-24 h-24 mx-auto bg-success rounded-full flex items-center justify-center mb-4 animate-pulse">
              <span className="material-icons text-success-foreground text-4xl">check_circle</span>
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              {t("success")} | {t("success_en")}
            </h2>
            <p className="text-muted-foreground">
              {t("kyc_complete")}<br />
              <span className="text-sm">{t("kyc_complete_en")}</span>
            </p>
          </div>

          {/* Status Card */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-center space-x-3">
              <span className="material-icons text-success">verified_user</span>
              <span className="font-semibold text-foreground">{t("verified")} | {t("verified_en")}</span>
            </div>
            
            <div className="text-sm text-muted-foreground space-y-1">
              <p>
                संदर्भ आईडी | Reference ID: 
                <span className="font-mono text-foreground ml-1" data-testid="text-reference-id">
                  {referenceId}
                </span>
              </p>
              <p>
                समय | Time: 
                <span className="font-mono text-foreground ml-1" data-testid="text-timestamp">
                  {currentTime}
                </span>
              </p>
            </div>
          </Card>

          {/* Next Steps */}
          <Card className="p-4">
            <h3 className="font-semibold text-foreground mb-3">अगले कदम | Next Steps</h3>
            <div className="space-y-2 text-sm text-muted-foreground text-left">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-primary rounded-full"></span>
                <span>24 घंटों में सत्यापन पूरा होगा | Verification will complete in 24 hours</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-primary rounded-full"></span>
                <span>SMS/Email में अपडेट मिलेगा | Updates via SMS/Email</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-primary rounded-full"></span>
                <span>संदर्भ आईडी को सुरक्षित रखें | Keep reference ID safe</span>
              </div>
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={handleDownloadReport}
              className="w-full bg-primary text-primary-foreground p-4 rounded-xl font-semibold"
              data-testid="button-download-report"
            >
              <span className="material-icons align-middle mr-2">download</span>
              रिपोर्ट डाउनलोड करें | Download Report
            </Button>
            
            <Button
              onClick={handleReturnToApp}
              variant="secondary"
              className="w-full p-3 font-medium"
              data-testid="button-return-home"
            >
              <span className="material-icons align-middle mr-2">home</span>
              मुख्य ऐप पर वापस जाएं | Return to Main App
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}
