'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { IScannerControls } from '@zxing/browser';
import { classifyCameraError, type CameraErrorKind } from './camera-errors';

export type ScannerStatus = 'starting' | 'scanning' | 'error';

type ScannerOptions = {
  videoRef: RefObject<HTMLVideoElement | null>;
  onDetected: (text: string) => boolean;
};

const CAMERA_CONSTRAINTS: MediaStreamConstraints = {
  audio: false,
  video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
};

const SCAN_INTERVAL_MS = 120;

async function createReader() {
  const [{ BrowserMultiFormatReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([
    import('@zxing/browser'),
    import('@zxing/library'),
  ]);
  const hints = new Map<number, unknown>([
    [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A]],
    [DecodeHintType.TRY_HARDER, true],
  ]);
  return new BrowserMultiFormatReader(hints, { delayBetweenScanAttempts: SCAN_INTERVAL_MS });
}

function torchSupported(controls: IScannerControls): boolean {
  try {
    const capabilities = controls.streamVideoCapabilitiesGet?.((track) => [track]) as Record<string, unknown> | undefined;
    return Boolean(controls.switchTorch && capabilities && 'torch' in capabilities);
  } catch {
    return false;
  }
}

export function useBarcodeScanner({ videoRef, onDetected }: ScannerOptions) {
  const [status, setStatus] = useState<ScannerStatus>('starting');
  const [errorKind, setErrorKind] = useState<CameraErrorKind | null>(null);
  const [canUseTorch, setCanUseTorch] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const controlsRef = useRef<IScannerControls | null>(null);
  const onDetectedRef = useRef(onDetected);

  useEffect(() => {
    onDetectedRef.current = onDetected;
  }, [onDetected]);

  useEffect(() => {
    let cancelled = false;

    async function start() {
      const video = videoRef.current;
      if (!video) return;
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('No media devices', 'NotFoundError');
        const reader = await createReader();
        const controls = await reader.decodeFromConstraints(CAMERA_CONSTRAINTS, video, (result) => {
          if (result && onDetectedRef.current(result.getText())) controlsRef.current?.stop();
        });
        if (cancelled) {
          controls.stop();
          return;
        }
        controlsRef.current = controls;
        setCanUseTorch(torchSupported(controls));
        setStatus('scanning');
      } catch (error) {
        if (cancelled) return;
        setErrorKind(classifyCameraError(error));
        setStatus('error');
      }
    }

    void start();
    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, [videoRef]);

  const toggleTorch = useCallback(async () => {
    const controls = controlsRef.current;
    if (!controls?.switchTorch) return;
    const next = !torchOn;
    try {
      await controls.switchTorch(next);
      setTorchOn(next);
    } catch {
      setCanUseTorch(false);
    }
  }, [torchOn]);

  return { status, errorKind, canUseTorch, torchOn, toggleTorch };
}
