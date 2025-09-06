// SDK Configuration for size optimization and modular loading
export interface SdkConfig {
  // Core features (always included)
  coreFeatures: {
    sessionManagement: boolean;
    basicValidation: boolean;
  };
  
  // Optional features (tree-shakable)
  optionalFeatures: {
    documentCapture: boolean;
    faceVerification: boolean;
    digiLocker: boolean;
    voiceGuidance: boolean;
    offlineMode: boolean;
    advancedOcr: boolean;
  };
  
  // Performance settings
  performance: {
    bundleSize: 'minimal' | 'standard' | 'full';
    lazyLoading: boolean;
    compression: boolean;
    caching: boolean;
  };
  
  // Processing preferences
  processing: {
    faceDetection: 'device' | 'server' | 'hybrid';
    ocrProcessing: 'device' | 'server' | 'hybrid';
    livenessCheck: 'device' | 'server' | 'hybrid';
  };
}

// Default lightweight configuration for rural/low-end devices
export const RURAL_OPTIMIZED_CONFIG: SdkConfig = {
  coreFeatures: {
    sessionManagement: true,
    basicValidation: true,
  },
  optionalFeatures: {
    documentCapture: true,
    faceVerification: true,
    digiLocker: false, // Loaded on demand
    voiceGuidance: false, // Loaded on demand
    offlineMode: true,
    advancedOcr: false, // Server-side for low-end devices
  },
  performance: {
    bundleSize: 'minimal',
    lazyLoading: true,
    compression: true,
    caching: true,
  },
  processing: {
    faceDetection: 'hybrid', // Basic on-device, advanced server-side
    ocrProcessing: 'server', // Too resource intensive for low-end devices
    livenessCheck: 'hybrid', // Basic checks on device, validation on server
  },
};

// SDK Bundle size targets (KB)
export const BUNDLE_SIZE_TARGETS = {
  minimal: 150, // Core KYC only
  standard: 300, // Core + document capture + basic face verification
  full: 500, // All features including offline, voice guidance, advanced OCR
};

// Feature flags for dynamic loading
export const FEATURE_FLAGS = {
  DIGILOCKER_INTEGRATION: 'digilocker',
  VOICE_GUIDANCE: 'voice',
  ADVANCED_OCR: 'ocr',
  OFFLINE_SYNC: 'offline',
  LLM_ASSISTANCE: 'llm',
} as const;