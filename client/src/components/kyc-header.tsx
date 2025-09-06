import { useLanguage } from "./language-provider";

export function KycHeader() {
  const { language, setLanguage, t } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === "hindi" ? "english" : "hindi");
  };

  return (
    <header className="bg-card shadow-sm border-b border-border">
      <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="material-icons text-primary-foreground text-lg">verified_user</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">Bharat KYC</h1>
            <p className="text-xs text-muted-foreground">सुरक्षित पहचान सत्यापन</p>
          </div>
        </div>
        <button 
          onClick={toggleLanguage}
          className="flex items-center space-x-1 px-3 py-1 bg-muted rounded-lg hover:bg-muted/80 transition-colors"
          data-testid="button-language-toggle"
        >
          <span className="material-icons text-sm">language</span>
          <span className="text-sm font-medium">
            {language === "hindi" ? "हिं" : "EN"}
          </span>
        </button>
      </div>
    </header>
  );
}
