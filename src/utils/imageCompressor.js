/**
 * Utilitaire de compression et conversion WebP côté client.
 * Optimisé pour réduire drastiquement l'utilisation de bande passante
 * sur les réseaux mobiles 3G/4G (ex: Abidjan) avant l'envoi au serveur.
 */

const DEFAULT_MAX_WIDTH = 1920;
const DEFAULT_MAX_HEIGHT = 1920;
const DEFAULT_QUALITY = 0.8;

/**
 * Compresse et convertit une image unique en WebP.
 *
 * @param {File|Blob} file - Fichier source
 * @param {Object} [options]
 * @param {number} [options.maxWidth=1920]
 * @param {number} [options.maxHeight=1920]
 * @param {number} [options.quality=0.8]
 * @returns {Promise<File>}
 */
export async function compressImageToWebP(file, {
  maxWidth = DEFAULT_MAX_WIDTH,
  maxHeight = DEFAULT_MAX_HEIGHT,
  quality = DEFAULT_QUALITY,
} = {}) {
  // Ignorer si ce n'est pas un fichier image
  if (!file || !file.type || !file.type.startsWith('image/')) {
    return file;
  }

  // Ne pas compresser les SVG ou GIF animés
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
    return file;
  }

  return new Promise((resolve) => {
    let objectUrl = null;

    try {
      objectUrl = URL.createObjectURL(file);
    } catch {
      // Si échec de createObjectURL, retourner l'original
      return resolve(file);
    }

    const img = new Image();

    img.onload = () => {
      try {
        let { width, height } = img;

        // Calcul du redimensionnement proportionnel
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          if (objectUrl) URL.revokeObjectURL(objectUrl);
          return resolve(file);
        }

        // Lissage haute qualité
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Fond blanc pour éviter le noir en cas de transparence
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);

        // Dessin de l'image redimensionnée
        ctx.drawImage(img, 0, 0, width, height);

        // Conversion en Blob WebP
        canvas.toBlob(
          (blob) => {
            if (objectUrl) URL.revokeObjectURL(objectUrl);

            if (!blob) {
              return resolve(file);
            }

            const originalName = file.name || 'image.jpg';
            const baseName = originalName.replace(/\.[^/.]+$/, '') || 'photo';
            const webpFileName = `${baseName}.webp`;

            const compressedFile = new File([blob], webpFileName, {
              type: 'image/webp',
              lastModified: Date.now(),
            });

            resolve(compressedFile);
          },
          'image/webp',
          quality
        );
      } catch (err) {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        console.warn('Erreur compression WebP client :', err);
        resolve(file);
      }
    };

    img.onerror = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

/**
 * Compresse une collection de fichiers images avant upload.
 *
 * @param {Array<File>} files
 * @param {Object} [options]
 * @returns {Promise<Array<File>>}
 */
export async function compressImages(files, options = {}) {
  if (!Array.isArray(files) || files.length === 0) return [];
  const tasks = files.map((f) => compressImageToWebP(f, options));
  return Promise.all(tasks);
}

/**
 * Formate un nombre d'octets en unité lisible (Ko, Mo).
 *
 * @param {number} bytes
 * @returns {string}
 */
export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 Ko';
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}
