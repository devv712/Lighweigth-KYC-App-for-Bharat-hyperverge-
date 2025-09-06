import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { KycHeader } from "@/components/kyc-header";
import { ProgressBar } from "@/components/progress-bar";
import { useLanguage } from "@/components/language-provider";

const documentTypes = [
  {
    key: "aadhaar",
    icon: "credit_card",
    gradient: "from-blue-500 to-blue-600",
    description: "12 अंकों का नंबर | 12-digit number"
  },
  {
    key: "pan",
    icon: "business_center",
    gradient: "from-green-500 to-green-600",
    description: "10 अक्षरों का कोड | 10-character code"
  },
  {
    key: "license",
    icon: "drive_eta",
    gradient: "from-orange-500 to-orange-600",
    description: "वैध लाइसेंस | Valid license"
  },
  {
    key: "voter_id",
    icon: "how_to_vote",
    gradient: "from-purple-500 to-purple-600",
    description: "मतदाता पहचान पत्र | Electoral photo ID"
  }
];

export default function DocumentSelection() {
  const [, setLocation] = useLocation();
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);
  const { t } = useLanguage();

  const handleDocumentSelect = (documentType: string) => {
    setSelectedDocument(documentType);
    setTimeout(() => {
      setLocation(`/capture/${documentType}`);
    }, 500);
  };

  const handleBack = () => {
    setLocation("/");
  };

  const handleDigilockerConnect = () => {
    // TODO: Implement DigiLocker integration
    alert("DigiLocker integration coming soon!");
  };

  return (
    <>
      <KycHeader />
      <main className="max-w-md mx-auto min-h-screen bg-background pb-20">
        <ProgressBar currentStep={1} totalSteps={3} onBack={handleBack} />
        
        <div className="p-6 space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-foreground text-center">
              {t("select_document")} | {t("select_document_en")}
            </h2>
            <p className="text-muted-foreground text-center">
              {t("choose_any_document")} | {t("choose_any_document_en")}
            </p>
          </div>

          {/* Document Options */}
          <div className="space-y-4">
            {documentTypes.map((doc) => (
              <Button
                key={doc.key}
                variant="outline"
                onClick={() => handleDocumentSelect(doc.key)}
                className={`w-full bg-card border-2 border-border rounded-xl p-4 transition-all hover:border-primary hover:shadow-md h-auto ${
                  selectedDocument === doc.key ? 'border-primary bg-blue-50 dark:bg-blue-950' : ''
                }`}
                data-testid={`button-document-${doc.key}`}
              >
                <div className="flex items-center space-x-4 w-full">
                  <div className={`w-12 h-12 bg-gradient-to-br ${doc.gradient} rounded-lg flex items-center justify-center`}>
                    <span className="material-icons text-white">{doc.icon}</span>
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="font-semibold text-foreground">{t(`${doc.key}_card`)} | {t(`${doc.key}_card_en`)}</h3>
                    <p className="text-sm text-muted-foreground">{doc.description}</p>
                  </div>
                  <div className="text-success">
                    <span className="material-icons">verified</span>
                  </div>
                </div>
              </Button>
            ))}
          </div>

          {/* DigiLocker Option */}
          <div className="bg-gradient-to-r from-primary to-blue-600 rounded-xl p-4 text-primary-foreground">
            <div className="flex items-center space-x-3 mb-3">
              <span className="material-icons text-2xl">cloud_done</span>
              <div>
                <h3 className="font-semibold">{t("connect_digilocker")}</h3>
                <p className="text-sm opacity-90">{t("connect_digilocker_en")}</p>
              </div>
            </div>
            <Button
              onClick={handleDigilockerConnect}
              className="w-full bg-white text-primary p-3 rounded-lg font-semibold hover:bg-gray-50"
              data-testid="button-digilocker-connect"
            >
              <span className="material-icons align-middle mr-2">link</span>
              Connect DigiLocker
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}
