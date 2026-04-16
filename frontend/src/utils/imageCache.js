/**
 * Image Cache Utilities
 * Helper functions to handle image caching issues
 */

/**
 * Force reload an image by adding a timestamp parameter
 * @param {string} imageUrl - The original image URL
 * @returns {string} - URL with cache-busting timestamp
 */
export const bustImageCache = (imageUrl) => {
  if (!imageUrl) return imageUrl;
  
  const separator = imageUrl.includes('?') ? '&' : '?';
  return `${imageUrl}${separator}t=${Date.now()}`;
};

/**
 * Remove timestamp parameters from URL to get base URL
 * @param {string} imageUrl - URL that may contain timestamp parameters
 * @returns {string} - Clean base URL
 */
export const getBaseImageUrl = (imageUrl) => {
  if (!imageUrl) return imageUrl;
  
  return imageUrl.split('?')[0];
};

/**
 * Preload an image to ensure it's cached
 * @param {string} imageUrl - URL of image to preload
 * @returns {Promise} - Resolves when image is loaded
 */
export const preloadImage = (imageUrl) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = imageUrl;
  });
};

/**
 * Clear browser cache for a specific image by forcing reload
 * @param {string} imageUrl - URL of image to refresh
 */
export const refreshImageCache = (imageUrl) => {
  if (!imageUrl) return;
  
  // Create a new image element to force browser to fetch fresh copy
  const img = new Image();
  img.src = bustImageCache(imageUrl);
};