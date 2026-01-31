
/**
 * Utility service for client-side image optimization.
 * Handles resizing and compression to reduce memory usage and improve load times.
 */

export interface OptimizationResult {
  url: string; // Base64 data URL
  originalSize: string;
  compressedSize: string;
  reduction: string;
}

const formatBytes = (bytes: number, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export const optimizeImage = (file: File, maxWidth = 1600, quality = 0.85): Promise<OptimizationResult> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        // Export as compressed JPEG
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        
        // Calculate stats
        const originalSize = formatBytes(file.size);
        const compressedSize = formatBytes(Math.round((compressedDataUrl.length * 3) / 4)); // Base64 size approx
        const reduction = Math.round((1 - (Math.round((compressedDataUrl.length * 3) / 4) / file.size)) * 100) + '%';

        resolve({
          url: compressedDataUrl,
          originalSize,
          compressedSize,
          reduction
        });
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};
