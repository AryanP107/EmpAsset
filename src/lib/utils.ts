import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getDirectImageUrl(url: string | undefined): string | undefined {
  if (!url) return url;

 
  const unsplashMatch = url.match(/unsplash\.com\/photos\/([a-zA-Z0-9_-]+)\/?$/) ||
    url.match(/unsplash\.com\/photos\/.*-([a-zA-Z0-9_-]+)\/?$/);

  if (unsplashMatch) {
    const id = unsplashMatch[1];
    // Return the download link which redirects to the actual image asset
    return `https://unsplash.com/photos/${id}/download?ixid=ais-applet&force=true`;
  }

  return url;
}
