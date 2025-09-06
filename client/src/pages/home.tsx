import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { KycHeader } from "@/components/kyc-header";
import { useLanguage } from "@/components/language-provider";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [, setLocation] = useLocation();
  const { language, setLanguage, t } = useLanguage();
  const { toast } = useToast();

  const startKycMutation = useMutation({
    mutationFn: async (data: { language: string; isOfflineSession: boolean }) => {
      const response = await apiRequest("POST", "/api/kyc/start", data);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        localStorage.setItem("kyc-session-id", data.sessionId);
        localStorage.setItem("kyc-id", data.kycId);
        setLocation("/documents");
      }
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleStartKyc = () => {
    startKycMutation.mutate({
      language,
      isOfflineSession: !navigator.onLine
    });
  };

  const handleLanguageSelect = (lang: "hindi" | "english") => {
    setLanguage(lang);
  };

  return (
    <>
      <KycHeader />
      <main className="max-w-md mx-auto min-h-screen bg-background pb-20">
        <div className="p-6 space-y-6">
          {/* Hero Section */}
          <div className="text-center space-y-4 py-8">
            <div className="w-24 h-24 mx-auto bg-gradient-to-br from-orange-400 via-white to-green-500 rounded-full flex items-center justify-center shadow-lg">
              <div className="w-20 h-20 bg-card rounded-full flex items-center justify-center">
                <span className="material-icons text-4xl text-primary">account_balance</span>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-foreground">
              {t("welcome")} | {t("welcome_en")}
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              {t("verify_identity")}<br />
              <span className="text-sm">{t("verify_identity_en")}</span>
            </p>
          </div>

          {/* Trust Indicators */}
          <Card className="p-4 space-y-3">
            <div className="flex items-center space-x-3">
              <span className="material-icons text-success">security</span>
              <span className="text-sm font-medium">{t("bank_security")} | {t("bank_security_en")}</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="material-icons text-success">offline_bolt</span>
              <span className="text-sm font-medium">{t("offline_support")} | {t("offline_support_en")}</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="material-icons text-success">schedule</span>
              <span className="text-sm font-medium">{t("complete_2min")} | {t("complete_2min_en")}</span>
            </div>
          </Card>

          {/* Language Selection */}
          <Card className="p-4">
            <h3 className="font-semibold mb-3 text-foreground">{t("choose_language")} | {t("choose_language_en")}</h3>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={language === "hindi" ? "default" : "outline"}
                onClick={() => handleLanguageSelect("hindi")}
                className="p-3 font-medium transition-all"
                data-testid="button-language-hindi"
              >
                हिंदी
              </Button>
              <Button
                variant={language === "english" ? "default" : "outline"}
                onClick={() => handleLanguageSelect("english")}
                className="p-3 font-medium transition-all"
                data-testid="button-language-english"
              >
                English
              </Button>
            </div>
          </Card>

          {/* Start Button */}
          <div className="space-y-4">
            <Button
              onClick={handleStartKyc}
              disabled={startKycMutation.isPending}
              className="w-full bg-primary text-primary-foreground p-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all"
              data-testid="button-start-kyc"
            >
              {startKycMutation.isPending ? (
                <span className="material-icons align-middle mr-2 animate-spin">sync</span>
              ) : (
                <span className="material-icons align-middle mr-2">arrow_forward</span>
              )}
              {t("start_kyc")} | {t("start_kyc_en")}
            </Button>
            
            <Button
              variant="secondary"
              className="w-full p-3 font-medium"
              data-testid="button-voice-guide"
            >
              <span className="material-icons align-middle mr-2">volume_up</span>
              {t("voice_guide")} | {t("voice_guide_en")}
            </Button>
          </div>

          {/* Help Section */}
          <div className="text-center space-y-2 pt-4">
            <p className="text-sm text-muted-foreground">{t("need_help")} | {t("need_help_en")}</p>
            <Button variant="link" className="text-primary font-medium" data-testid="button-help-call">
              <span className="material-icons text-sm align-middle mr-1">support_agent</span>
              1800-XXX-XXXX पर कॉल करें
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}
