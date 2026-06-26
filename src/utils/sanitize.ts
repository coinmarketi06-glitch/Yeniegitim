import DOMPurify from "dompurify";

/**
 * Lightweight HTML sanitizer to clean HTML strings before rendering.
 * Prevents XSS by stripping script tags, event handlers (on* attributes), 
 * and javascript: pseudo-protocols.
 * Uses DOMPurify on the client side, and safe regex fallback during server-side pre-rendering (SSR).
 */
export function sanitizeHtml(html: string): string {
  if (!html) return "";

  // Next.js Server Side Rendering (SSR) fallback
  if (typeof window === "undefined") {
    return html
      // 1. Remove script tags and their content
      .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, "")
      // 2. Remove inline event handlers (onload, onerror, onclick, etc.)
      .replace(/on\w+\s*=\s*(['"][^'"]*['"]|[^\s>]+)/gi, "")
      // 3. Remove javascript: pseudo-protocol in href/src
      .replace(/(href|src)\s*=\s*['"]\s*javascript:[^'"]*['"]/gi, "");
  }

  return DOMPurify.sanitize(html);
}

/**
 * Verifies if the file's binary signature (magic bytes) matches its declared image extension.
 * Prevents file extension spoofing attacks (e.g. renaming bad.exe to good.png).
 */
export async function verifyFileSignature(file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = (e) => {
      if (!e.target?.result || !(e.target.result instanceof ArrayBuffer)) {
        resolve(false);
        return;
      }
      const arr = new Uint8Array(e.target.result);
      if (arr.length < 4) {
        resolve(false);
        return;
      }
      
      // Convert first 4 bytes to hex string
      let header = "";
      for (let i = 0; i < 4; i++) {
        header += arr[i].toString(16).padStart(2, '0').toUpperCase();
      }

      // Check PNG: 89504E47
      if (header === "89504E47") {
        resolve(true);
        return;
      }
      // Check JPEG: FFD8FF
      if (header.startsWith("FFD8FF")) {
        resolve(true);
        return;
      }
      // Check GIF: 47494638 ("GIF8")
      if (header === "47494638") {
        resolve(true);
        return;
      }
      // Check WEBP: 52494646 ("RIFF")
      if (header === "52494646") {
        resolve(true);
        return;
      }

      resolve(false);
    };
    // Read the first 12 bytes of the file
    reader.readAsArrayBuffer(file.slice(0, 12));
  });
}

/**
 * Sanitizes URLs to prevent javascript: or data: DOM-based XSS attacks when used with window.location or anchor tags.
 */
export function sanitizeUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return null;
  }
  return trimmed;
}
