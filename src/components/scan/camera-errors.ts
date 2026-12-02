export type CameraErrorKind = 'permission-denied' | 'no-camera' | 'insecure-context' | 'generic';

export function classifyCameraError(error: unknown): CameraErrorKind {
  if (typeof window !== 'undefined' && !window.isSecureContext) return 'insecure-context';
  const name = error instanceof Error || error instanceof DOMException ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'permission-denied';
  if (name === 'NotFoundError' || name === 'OverconstrainedError' || name === 'NotReadableError') return 'no-camera';
  return 'generic';
}

export const cameraErrorMessageKeys = {
  'permission-denied': 'permissionDenied',
  'no-camera': 'noCamera',
  'insecure-context': 'insecureContext',
  generic: 'genericError',
} as const;
