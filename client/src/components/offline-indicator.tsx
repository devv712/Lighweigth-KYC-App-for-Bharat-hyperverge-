import { useState, useEffect } from "react";
import { useLanguage } from "./language-provider";

export function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const { t } = useLanguage();

  useEffect(() => {
    function handleOnline() {
      setIsOffline(false);
    }

    function handleOffline() {
      setIsOffline(true);
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div 
      className="fixed top-0 left-0 right-0 bg-destructive text-destructive-foreground p-2 text-center text-sm font-medium z-50 offline-indicator"
      data-testid="offline-indicator"
    >
      <span className="material-icons text-sm align-middle mr-1">wifi_off</span>
      {t("offline_mode")} | {t("offline_mode_en")} - {t("data_safe")} | {t("data_safe_en")}
    </div>
  );
}
