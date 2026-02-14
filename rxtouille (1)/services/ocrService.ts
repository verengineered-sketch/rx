import Tesseract from 'tesseract.js';

export const extractTextFromImage = async (
  imageSource: CanvasImageSource | Blob | string,
  onProgress: (m: Tesseract.LoggerMessage) => void
): Promise<string> => {
  try {
    const worker = await Tesseract.createWorker('eng', 1, {
      logger: (m) => onProgress(m),
    });
    
    // Perform recognition
    const { data: { text } } = await worker.recognize(imageSource);
    
    await worker.terminate();
    return text;
  } catch (error) {
    console.error("OCR Error:", error);
    throw new Error("Failed to extract text from image.");
  }
};

/**
 * Pre-processes an image for better OCR results.
 * Increases contrast and converts to grayscale.
 */
export const preprocessImage = (imageElement: HTMLImageElement | HTMLVideoElement): string => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) throw new Error("Could not get canvas context");

  canvas.width = imageElement instanceof HTMLVideoElement ? imageElement.videoWidth : imageElement.naturalWidth;
  canvas.height = imageElement instanceof HTMLVideoElement ? imageElement.videoHeight : imageElement.naturalHeight;

  // Draw original
  ctx.drawImage(imageElement, 0, 0, canvas.width, canvas.height);

  // Apply basic thresholding/contrast filter
  ctx.filter = 'grayscale(100%) contrast(150%)';
  ctx.drawImage(imageElement, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL('image/jpeg');
};