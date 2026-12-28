import { useState } from 'react';

function detectWebGL() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return true;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

/**
 * Detects WebGL rendering availability once on mount.
 */
export function useWebGLSupport() {
  const [supported] = useState(() => detectWebGL());
  return supported;
}
