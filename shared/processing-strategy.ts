// Advanced processing strategies for on-device vs server-side trade-offs

export interface DeviceCapabilities {
  ram: number; // MB
  cores: number;
  webgl: boolean;
  webAssembly: boolean;
  camera: boolean;
  networkSpeed: 'slow-2g' | '2g' | '3g' | '4g' | 'wifi';
  batteryLevel?: number;
}

export interface ProcessingDecision {
  strategy: 'device' | 'server' | 'hybrid';
  reasoning: string;
  fallback?: 'device' | 'server';
}

export class ProcessingOptimizer {
  static determineProcessingStrategy(
    feature: 'face-detection' | 'ocr' | 'liveness' | 'document-validation',
    capabilities: DeviceCapabilities
  ): ProcessingDecision {
    
    switch (feature) {
      case 'face-detection':
        return this.optimizeFaceDetection(capabilities);
      
      case 'ocr':
        return this.optimizeOCR(capabilities);
      
      case 'liveness':
        return this.optimizeLiveness(capabilities);
      
      case 'document-validation':
        return this.optimizeDocumentValidation(capabilities);
      
      default:
        return {
          strategy: 'server',
          reasoning: 'Unknown feature, defaulting to server processing'
        };
    }
  }

  private static optimizeFaceDetection(capabilities: DeviceCapabilities): ProcessingDecision {
    // High-end device: Full on-device processing
    if (capabilities.ram >= 4000 && capabilities.cores >= 4 && capabilities.webgl) {
      return {
        strategy: 'device',
        reasoning: 'High-end device with sufficient RAM and WebGL support',
        fallback: 'server'
      };
    }
    
    // Mid-range: Hybrid approach
    if (capabilities.ram >= 2000 && capabilities.cores >= 2) {
      return {
        strategy: 'hybrid',
        reasoning: 'Mid-range device - basic detection on device, complex processing on server',
        fallback: 'server'
      };
    }
    
    // Low-end: Server processing only
    return {
      strategy: 'server',
      reasoning: 'Low-end device - insufficient resources for face detection',
    };
  }

  private static optimizeOCR(capabilities: DeviceCapabilities): ProcessingDecision {
    // OCR is computationally expensive, consider network speed vs processing power
    if (capabilities.ram >= 3000 && capabilities.webAssembly && 
        ['slow-2g', '2g'].includes(capabilities.networkSpeed)) {
      return {
        strategy: 'device',
        reasoning: 'Sufficient device power with poor network - process locally',
        fallback: 'server'
      };
    }
    
    // For most rural scenarios with decent network, server is better
    if (['3g', '4g', 'wifi'].includes(capabilities.networkSpeed)) {
      return {
        strategy: 'server',
        reasoning: 'Good network connectivity - leverage server processing power'
      };
    }
    
    // Poor network, low-end device: Hybrid with heavy compression
    return {
      strategy: 'hybrid',
      reasoning: 'Poor network and low-end device - compress and send key regions only',
      fallback: 'server'
    };
  }

  private static optimizeLiveness(capabilities: DeviceCapabilities): ProcessingDecision {
    // Liveness checks can be partially done on device for speed
    if (capabilities.camera && capabilities.ram >= 1500) {
      return {
        strategy: 'hybrid',
        reasoning: 'Basic liveness checks on device, verification on server',
        fallback: 'server'
      };
    }
    
    return {
      strategy: 'server',
      reasoning: 'Limited device capabilities - full server processing'
    };
  }

  private static optimizeDocumentValidation(capabilities: DeviceCapabilities): ProcessingDecision {
    // Document validation requires complex algorithms and databases
    if (['4g', 'wifi'].includes(capabilities.networkSpeed)) {
      return {
        strategy: 'server',
        reasoning: 'Complex validation logic best handled server-side with good connectivity'
      };
    }
    
    // Poor connectivity: Cache common validation rules locally
    return {
      strategy: 'hybrid',
      reasoning: 'Poor connectivity - basic checks locally, detailed validation when connected',
      fallback: 'device'
    };
  }
}

// Network-aware processing decisions
export class NetworkOptimizer {
  static shouldDefer(networkSpeed: string, processingTime: number): boolean {
    const thresholds = {
      'slow-2g': 30000, // 30 seconds
      '2g': 15000,      // 15 seconds
      '3g': 8000,       // 8 seconds
      '4g': 3000,       // 3 seconds
      'wifi': 1000      // 1 second
    };
    
    return processingTime > (thresholds[networkSpeed as keyof typeof thresholds] || 10000);
  }
}