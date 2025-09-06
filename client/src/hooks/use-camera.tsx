import { useRef, useState, useEffect } from "react";

export function useCamera(facingMode: "user" | "environment" = "environment") {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreamActive, setIsStreamActive] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [facingMode]);

  const startCamera = async () => {
    try {
      setError(null);
      setIsStreamActive(false);
      
      // Check if mediaDevices is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera not supported in this browser");
      }

      console.log("Requesting camera access with facingMode:", facingMode);

      // Try with specific constraints first
      let constraints = {
        video: {
          facingMode: facingMode,
          width: { ideal: 1280, min: 640 },
          height: { ideal: 720, min: 480 }
        }
      };

      let mediaStream;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (error) {
        console.warn("Failed with specific constraints, trying basic constraints");
        // Fallback to basic constraints
        constraints = {
          video: {
            facingMode: facingMode
          }
        };
        mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      }

      if (videoRef.current && mediaStream) {
        console.log("Setting video srcObject");
        videoRef.current.srcObject = mediaStream;
        
        // Wait for video to be ready
        await new Promise((resolve, reject) => {
          if (!videoRef.current) {
            reject(new Error("Video element lost"));
            return;
          }

          const video = videoRef.current;
          
          const onLoadedMetadata = () => {
            console.log("Video metadata loaded", {
              videoWidth: video.videoWidth,
              videoHeight: video.videoHeight,
              readyState: video.readyState
            });
            video.removeEventListener('loadedmetadata', onLoadedMetadata);
            video.removeEventListener('error', onError);
            resolve(undefined);
          };

          const onError = (err: Event) => {
            console.error("Video error:", err);
            video.removeEventListener('loadedmetadata', onLoadedMetadata);
            video.removeEventListener('error', onError);
            reject(new Error("Video failed to load"));
          };

          video.addEventListener('loadedmetadata', onLoadedMetadata);
          video.addEventListener('error', onError);

          // Timeout after 10 seconds
          setTimeout(() => {
            video.removeEventListener('loadedmetadata', onLoadedMetadata);
            video.removeEventListener('error', onError);
            if (video.readyState < 2) {
              reject(new Error("Video loading timeout"));
            }
          }, 10000);
        });

        setStream(mediaStream);
        setIsStreamActive(true);
        console.log("Camera started successfully");
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
      
      let errorMessage = "Camera access failed";
      if (error instanceof Error) {
        if (error.name === "NotAllowedError") {
          errorMessage = "कैमरा अनुमति नहीं दी गई। कैमरा एक्सेस की अनुमति दें। | Camera permission denied. Please allow camera access.";
        } else if (error.name === "NotFoundError") {
          errorMessage = "इस डिवाइस पर कोई कैमरा नहीं मिला। | No camera found on this device.";
        } else if (error.name === "NotReadableError") {
          errorMessage = "कैमरा दूसरे एप्लिकेशन द्वारा उपयोग में है। | Camera is already in use by another application.";
        } else if (error.name === "OverconstrainedError") {
          errorMessage = "कैमरा सेटिंग्स समर्थित नहीं हैं। | Camera settings not supported.";
        } else {
          errorMessage = error.message;
        }
      }
      
      setError(errorMessage);
      setIsStreamActive(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setIsStreamActive(false);
    }
  };

  const capturePhoto = async (): Promise<Blob | null> => {
    console.log("capturePhoto called", { 
      hasVideo: !!videoRef.current, 
      hasCanvas: !!canvasRef.current, 
      isStreamActive,
      videoWidth: videoRef.current?.videoWidth,
      videoHeight: videoRef.current?.videoHeight
    });

    if (!videoRef.current || !canvasRef.current || !isStreamActive) {
      console.error("Missing required elements for photo capture");
      return null;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) {
      console.error("Cannot get canvas context");
      return null;
    }

    // Check if video is ready
    if (video.videoWidth === 0 || video.videoHeight === 0) {
      console.error("Video not ready, dimensions are 0");
      return null;
    }

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    console.log("Drawing video to canvas", { width: canvas.width, height: canvas.height });

    // Draw video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert canvas to blob
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        console.log("Canvas.toBlob result:", blob);
        resolve(blob);
      }, 'image/jpeg', 0.8);
    });
  };

  const switchCamera = async (facingMode: "user" | "environment") => {
    stopCamera();
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
        setIsStreamActive(true);
      }
    } catch (error) {
      console.error("Error switching camera:", error);
    }
  };

  return {
    videoRef,
    canvasRef,
    isStreamActive,
    error,
    capturePhoto,
    startCamera,
    stopCamera,
    switchCamera
  };
}
