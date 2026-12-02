'use client';

import { useCallback, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
import { cleanBarcodeInput, isValidBarcode } from '@/lib/parsing/barcode';
import { BarcodeForm } from '@/components/home/BarcodeForm';
import { CloseIcon, TorchIcon } from '@/components/ui/icons';
import { buttonClass } from '@/components/ui/styles';
import { useBarcodeScanner } from './useBarcodeScanner';
import { cameraErrorMessageKeys } from './camera-errors';

const DETECTION_VIBRATION_MS = 80;
const INVALID_NOTICE_MS = 2500;

export function BarcodeScanner() {
  const t = useTranslations('Scan');
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [detected, setDetected] = useState<string | null>(null);
  const [invalidNotice, setInvalidNotice] = useState(false);
  const [showManual, setShowManual] = useState(false);

  const handleDetected = useCallback(
    (raw: string) => {
      const barcode = cleanBarcodeInput(raw);
      if (!isValidBarcode(barcode)) {
        setInvalidNotice(true);
        window.setTimeout(() => setInvalidNotice(false), INVALID_NOTICE_MS);
        return false;
      }
      navigator.vibrate?.(DETECTION_VIBRATION_MS);
      setDetected(barcode);
      router.push({ pathname: '/product/[barcode]', params: { barcode } });
      return true;
    },
    [router],
  );

  const { status, errorKind, canUseTorch, torchOn, toggleTorch } = useBarcodeScanner({ videoRef, onDetected: handleDetected });
  const hasError = status === 'error';

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-black text-white">
      <h1 className="sr-only">{t('title')}</h1>
      <div className="relative flex-1 overflow-hidden">
        <video
          ref={videoRef}
          className="absolute inset-0 size-full object-cover"
          playsInline
          muted
          autoPlay
          aria-label={t('viewfinder')}
        />
        {!hasError && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <div className="relative h-40 w-[78%] max-w-md rounded-lg shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]">
              <span className="absolute -top-0.5 -left-0.5 size-8 rounded-tl-lg border-t-4 border-l-4 border-white" />
              <span className="absolute -top-0.5 -right-0.5 size-8 rounded-tr-lg border-t-4 border-r-4 border-white" />
              <span className="absolute -bottom-0.5 -left-0.5 size-8 rounded-bl-lg border-b-4 border-l-4 border-white" />
              <span className="absolute -right-0.5 -bottom-0.5 size-8 rounded-br-lg border-r-4 border-b-4 border-white" />
              <span className="absolute inset-x-4 top-1/2 h-0.5 bg-red-500/80" />
            </div>
          </div>
        )}

        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <Link
            href="/"
            className="inline-flex size-12 items-center justify-center rounded-full bg-black/60"
            aria-label={t('close')}
          >
            <CloseIcon size={26} />
          </Link>
          {canUseTorch && (
            <button
              type="button"
              onClick={() => void toggleTorch()}
              aria-pressed={torchOn}
              className={`inline-flex size-12 items-center justify-center rounded-full ${torchOn ? 'bg-white text-black' : 'bg-black/60'}`}
              aria-label={torchOn ? t('torchOff') : t('torchOn')}
            >
              <TorchIcon size={24} />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3 bg-paper p-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-ink">
        <p role="status" aria-live="polite" className="min-h-6 text-center font-semibold">
          {hasError && errorKind
            ? t(cameraErrorMessageKeys[errorKind])
            : detected
              ? t('detected', { barcode: detected })
              : invalidNotice
                ? t('invalidDetected')
                : status === 'starting'
                  ? t('starting')
                  : t('instructions')}
        </p>
        {hasError || showManual ? (
          <div>
            <h2 className="mb-2 font-bold">{t('manualTitle')}</h2>
            <BarcodeForm autoFocus={!hasError} />
          </div>
        ) : (
          <button type="button" onClick={() => setShowManual(true)} className={buttonClass('secondary', 'md', 'w-full')}>
            {t('manualTitle')}
          </button>
        )}
      </div>
    </div>
  );
}
