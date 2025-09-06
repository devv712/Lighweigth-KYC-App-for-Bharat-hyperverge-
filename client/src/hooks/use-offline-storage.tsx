import { useState, useEffect } from "react";

interface OfflineData {
  sessionId: string;
  language: string;
  documentType?: string;
  documentImage?: string;
  selfieImage?: string;
  timestamp: string;
}

export function useOfflineStorage() {
  const [offlineData, setOfflineData] = useState<OfflineData[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("kyc-offline-data");
    if (saved) {
      setOfflineData(JSON.parse(saved));
    }
  }, []);

  const saveOfflineSession = (data: OfflineData) => {
    const updated = [...offlineData, data];
    setOfflineData(updated);
    localStorage.setItem("kyc-offline-data", JSON.stringify(updated));
  };

  const syncOfflineData = async () => {
    if (offlineData.length === 0 || !navigator.onLine) return;

    try {
      const response = await fetch("/api/kyc/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offlineData }),
      });

      if (response.ok) {
        // Clear offline data after successful sync
        setOfflineData([]);
        localStorage.removeItem("kyc-offline-data");
        return true;
      }
    } catch (error) {
      console.error("Sync failed:", error);
      return false;
    }
  };

  const clearOfflineData = () => {
    setOfflineData([]);
    localStorage.removeItem("kyc-offline-data");
  };

  return {
    offlineData,
    saveOfflineSession,
    syncOfflineData,
    clearOfflineData,
    hasOfflineData: offlineData.length > 0
  };
}
