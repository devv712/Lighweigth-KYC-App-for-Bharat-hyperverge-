// Document capture and OCR utilities

export interface DocumentOCRResult {
  documentType: string;
  documentNumber: string;
  name: string;
  dateOfBirth: string;
  gender: string;
  address?: string;
  confidence: number;
}

export class DocumentCaptureService {
  
  // Simulate OCR processing
  async processDocument(imageBlob: Blob, documentType: string): Promise<DocumentOCRResult> {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simulate different document processing
        const mockResults: Record<string, Partial<DocumentOCRResult>> = {
          aadhaar: {
            documentNumber: "XXXX XXXX 1234",
            name: "राज कुमार शर्मा",
            dateOfBirth: "15/06/1985",
            gender: "पुरुष",
            address: "गाँव: सुंदरपुर, जिला: रायबरेली, उत्तर प्रदेश"
          },
          pan: {
            documentNumber: "ABCDE1234F",
            name: "RAJ KUMAR SHARMA",
            dateOfBirth: "15/06/1985",
            gender: "Male"
          },
          license: {
            documentNumber: "UP1420220001234",
            name: "राज कुमार शर्मा",
            dateOfBirth: "15-06-1985",
            gender: "M",
            address: "सुंदरपुर, रायबरेली, UP - 229001"
          },
          voter_id: {
            documentNumber: "ABC1234567",
            name: "राज कुमार शर्मा",
            dateOfBirth: "15/06/1985",
            gender: "पुरुष",
            address: "सुंदरपुर, रायबरेली, उत्तर प्रदेश"
          }
        };

        resolve({
          documentType,
          confidence: Math.random() * 0.15 + 0.85, // 85-100%
          ...mockResults[documentType],
        } as DocumentOCRResult);
      }, 1500);
    });
  }

  // Image quality checks
  validateDocumentImage(imageBlob: Blob): Promise<{ isValid: boolean; issues: string[] }> {
    return new Promise((resolve) => {
      const issues: string[] = [];
      
      // Simulate image quality validation
      if (Math.random() < 0.1) issues.push("Image too blurry");
      if (Math.random() < 0.1) issues.push("Poor lighting");
      if (Math.random() < 0.05) issues.push("Document not fully visible");
      
      resolve({
        isValid: issues.length === 0,
        issues
      });
    });
  }

  // Compress image for mobile upload
  async compressImage(file: File, maxWidth = 1920, quality = 0.8): Promise<Blob> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();
      
      img.onload = () => {
        const ratio = Math.min(maxWidth / img.width, maxWidth / img.height);
        canvas.width = img.width * ratio;
        canvas.height = img.height * ratio;
        
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
        }, 'image/jpeg', quality);
      };
      
      img.src = URL.createObjectURL(file);
    });
  }
}

export const documentCaptureService = new DocumentCaptureService();
