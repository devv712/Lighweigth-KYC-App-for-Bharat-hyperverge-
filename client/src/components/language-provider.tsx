import { createContext, useContext, useState, useEffect } from "react";

type Language = "hindi" | "english";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  hindi: {
    welcome: "स्वागत है",
    "welcome_en": "Welcome",
    "verify_identity": "अपनी पहचान सत्यापित करने के लिए 3 आसान चरणों में",
    "verify_identity_en": "Verify your identity in 3 easy steps",
    "bank_security": "बैंक-स्तरीय सुरक्षा",
    "bank_security_en": "Bank-level security",
    "offline_support": "ऑफ़लाइन समर्थन",
    "offline_support_en": "Offline support",
    "complete_2min": "2 मिनट में पूर्ण",
    "complete_2min_en": "Complete in 2 minutes",
    "choose_language": "भाषा चुनें",
    "choose_language_en": "Choose Language",
    "start_kyc": "शुरू करें",
    "start_kyc_en": "Start KYC",
    "voice_guide": "आवाज़ गाइड",
    "voice_guide_en": "Voice Guide",
    "need_help": "सहायता चाहिए?",
    "need_help_en": "Need help?",
    "select_document": "दस्तावेज़ चुनें",
    "select_document_en": "Select Document",
    "choose_any_document": "कोई एक दस्तावेज़ चुनें",
    "choose_any_document_en": "Choose any one document",
    "aadhaar_card": "आधार कार्ड",
    "aadhaar_card_en": "Aadhaar Card",
    "pan_card": "पैन कार्ड",
    "pan_card_en": "PAN Card",
    "driving_license": "ड्राइविंग लाइसेंस",
    "driving_license_en": "Driving License",
    "voter_id": "वोटर आईडी",
    "voter_id_en": "Voter ID",
    "connect_digilocker": "DigiLocker से जोड़ें",
    "connect_digilocker_en": "Connect with DigiLocker",
    "take_photo": "की फोटो लें",
    "face_verification": "चेहरे का सत्यापन करें",
    "face_verification_en": "Face Verification",
    "review_details": "विवरण की समीक्षा करें",
    "review_details_en": "Review Details",
    "success": "सफल!",
    "success_en": "Success!",
    "kyc_complete": "आपका KYC सत्यापन पूरा हो गया है",
    "kyc_complete_en": "Your KYC verification is complete",
    "verified": "सत्यापित",
    "verified_en": "Verified",
    "offline_mode": "ऑफ़लाइन मोड",
    "offline_mode_en": "Offline Mode",
    "data_safe": "आपका डेटा सुरक्षित है",
    "data_safe_en": "Your data is safe"
  },
  english: {
    welcome: "Welcome",
    "welcome_en": "Welcome",
    "verify_identity": "Verify your identity in 3 easy steps",
    "verify_identity_en": "Verify your identity in 3 easy steps",
    "bank_security": "Bank-level security",
    "bank_security_en": "Bank-level security",
    "offline_support": "Offline support",
    "offline_support_en": "Offline support",
    "complete_2min": "Complete in 2 minutes",
    "complete_2min_en": "Complete in 2 minutes",
    "choose_language": "Choose Language",
    "choose_language_en": "Choose Language",
    "start_kyc": "Start KYC",
    "start_kyc_en": "Start KYC",
    "voice_guide": "Voice Guide",
    "voice_guide_en": "Voice Guide",
    "need_help": "Need help?",
    "need_help_en": "Need help?",
    "select_document": "Select Document",
    "select_document_en": "Select Document",
    "choose_any_document": "Choose any one document",
    "choose_any_document_en": "Choose any one document",
    "aadhaar_card": "Aadhaar Card",
    "aadhaar_card_en": "Aadhaar Card",
    "pan_card": "PAN Card",
    "pan_card_en": "PAN Card",
    "driving_license": "Driving License",
    "driving_license_en": "Driving License",
    "voter_id": "Voter ID",
    "voter_id_en": "Voter ID",
    "connect_digilocker": "Connect with DigiLocker",
    "connect_digilocker_en": "Connect with DigiLocker",
    "take_photo": "Take Photo of",
    "face_verification": "Face Verification",
    "face_verification_en": "Face Verification",
    "review_details": "Review Details",
    "review_details_en": "Review Details",
    "success": "Success!",
    "success_en": "Success!",
    "kyc_complete": "Your KYC verification is complete",
    "kyc_complete_en": "Your KYC verification is complete",
    "verified": "Verified",
    "verified_en": "Verified",
    "offline_mode": "Offline Mode",
    "offline_mode_en": "Offline Mode",
    "data_safe": "Your data is safe",
    "data_safe_en": "Your data is safe"
  }
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("hindi");

  useEffect(() => {
    const savedLang = localStorage.getItem("kyc-language") as Language;
    if (savedLang) {
      setLanguage(savedLang);
    }
  }, []);

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem("kyc-language", lang);
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations.hindi] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleLanguageChange, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
