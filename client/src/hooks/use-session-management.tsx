// Session management hook for resume/retry flows
import { useState, useEffect, useCallback } from 'react';
import { apiRequest } from '@/lib/queryClient';

export interface SessionState {
  currentStep: string;
  stepData: any;
  isInterrupted: boolean;
  canResume: boolean;
  deviceCapabilities: any;
  networkQuality: string;
}

export interface DeviceCapabilities {
  ram: number;
  cores: number;
  webgl: boolean;
  webAssembly: boolean;
  camera: boolean;
  networkSpeed: 'slow-2g' | '2g' | '3g' | '4g' | 'wifi';
  batteryLevel?: number;
}

export function useSessionManagement() {
  const [sessionState, setSessionState] = useState<SessionState | null>(null);
  const [isResuming, setIsResuming] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  // Detect device capabilities
  const detectDeviceCapabilities = useCallback((): DeviceCapabilities => {
    const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    
    // Estimate RAM (rough approximation)
    const estimateRAM = () => {
      const memory = (navigator as any).deviceMemory;
      if (memory) return memory * 1024; // Convert GB to MB
      
      // Fallback estimation based on other factors
      const cores = navigator.hardwareConcurrency || 2;
      const webgl = !!document.createElement('canvas').getContext('webgl');
      
      if (cores >= 8 && webgl) return 8000; // High-end
      if (cores >= 4 && webgl) return 4000; // Mid-range
      if (cores >= 2) return 2000; // Low-mid
      return 1000; // Low-end
    };

    // Network speed detection
    const getNetworkSpeed = (): 'slow-2g' | '2g' | '3g' | '4g' | 'wifi' => {
      if (!connection) return 'wifi'; // Default assumption
      
      const effectiveType = connection.effectiveType;
      if (effectiveType === 'slow-2g') return 'slow-2g';
      if (effectiveType === '2g') return '2g';
      if (effectiveType === '3g') return '3g';
      if (effectiveType === '4g') return '4g';
      
      return 'wifi';
    };

    return {
      ram: estimateRAM(),
      cores: navigator.hardwareConcurrency || 2,
      webgl: !!document.createElement('canvas').getContext('webgl'),
      webAssembly: typeof WebAssembly !== 'undefined',
      camera: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
      networkSpeed: getNetworkSpeed(),
      batteryLevel: (navigator as any).getBattery ? undefined : undefined, // Will be async
    };
  }, []);

  // Save session state
  const saveSessionState = useCallback(async (
    sessionId: string,
    step: string,
    data: any
  ) => {
    try {
      const capabilities = detectDeviceCapabilities();
      const connection = (navigator as any).connection;
      
      const stateData = {
        kycSessionId: sessionId,
        currentStep: step,
        stepData: data,
        isInterrupted: false,
        canResume: true,
        deviceCapabilities: capabilities,
        networkQuality: capabilities.networkSpeed,
      };

      await apiRequest(`/api/kyc/${sessionId}/state`, {
        method: 'POST',
        body: JSON.stringify(stateData),
      });

      setSessionState(stateData);
    } catch (error) {
      console.error('Failed to save session state:', error);
    }
  }, [detectDeviceCapabilities]);

  // Mark session as interrupted
  const markInterrupted = useCallback(async (sessionId: string) => {
    try {
      await apiRequest(`/api/kyc/${sessionId}/interrupt`, {
        method: 'POST',
      });
    } catch (error) {
      console.error('Failed to mark session as interrupted:', error);
    }
  }, []);

  // Resume session
  const resumeSession = useCallback(async (sessionId: string) => {
    setIsResuming(true);
    try {
      const response = await apiRequest(`/api/kyc/${sessionId}/state`);
      const state = response.json();
      
      if (state.canResume) {
        setSessionState(state);
        return state;
      } else {
        throw new Error('Session cannot be resumed');
      }
    } catch (error) {
      console.error('Failed to resume session:', error);
      return null;
    } finally {
      setIsResuming(false);
    }
  }, []);

  // Retry with exponential backoff
  const retryWithBackoff = useCallback(async (
    operation: () => Promise<any>,
    maxRetries: number = 3
  ) => {
    let lastError: Error;
    
    for (let i = 0; i <= maxRetries; i++) {
      try {
        setRetryCount(i);
        const result = await operation();
        setRetryCount(0);
        return result;
      } catch (error) {
        lastError = error as Error;
        
        if (i === maxRetries) break;
        
        // Exponential backoff: 1s, 2s, 4s, 8s...
        const delay = Math.pow(2, i) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw lastError!;
  }, []);

  // Handle network reconnection
  useEffect(() => {
    const handleOnline = () => {
      console.log('Network reconnected, attempting to sync...');
      // Trigger offline queue processing
      if (sessionState?.kycSessionId) {
        processOfflineQueue(sessionState.kycSessionId);
      }
    };

    const handleOffline = () => {
      console.log('Network disconnected, entering offline mode...');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [sessionState]);

  // Process offline queue when network is restored
  const processOfflineQueue = useCallback(async (sessionId: string) => {
    try {
      await apiRequest(`/api/kyc/${sessionId}/process-offline-queue`, {
        method: 'POST',
      });
    } catch (error) {
      console.error('Failed to process offline queue:', error);
    }
  }, []);

  return {
    sessionState,
    isResuming,
    retryCount,
    saveSessionState,
    markInterrupted,
    resumeSession,
    retryWithBackoff,
    detectDeviceCapabilities,
    processOfflineQueue,
  };
}