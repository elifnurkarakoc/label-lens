'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Worker } from 'tesseract.js';
import { cleanOcrText } from '@/lib/parsing/ingredients';
import { prepareImageForOcr } from './prepare-image';

export type OcrState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'recognizing'; progress: number }
  | { status: 'error' }
  | { status: 'empty' }
  | { status: 'done' };

const OCR_LANGUAGES = ['tur', 'eng'];
const RECOGNIZING_STATUS = 'recognizing text';

export function useOcr() {
  const [state, setState] = useState<OcrState>({ status: 'idle' });
  const workerRef = useRef<Promise<Worker> | null>(null);

  const getWorker = useCallback(async () => {
    workerRef.current ??= import('tesseract.js').then(({ createWorker }) =>
      createWorker(OCR_LANGUAGES, 1, {
        logger: (message) => {
          if (message.status === RECOGNIZING_STATUS) {
            setState({ status: 'recognizing', progress: Math.round(message.progress * 100) });
          }
        },
      }),
    );
    try {
      return await workerRef.current;
    } catch (error) {
      workerRef.current = null;
      throw error;
    }
  }, []);

  useEffect(
    () => () => {
      void workerRef.current?.then((worker) => worker.terminate()).catch(() => undefined);
    },
    [],
  );

  const recognize = useCallback(
    async (file: File): Promise<string | null> => {
      setState({ status: 'loading' });
      try {
        const [worker, image] = await Promise.all([getWorker(), prepareImageForOcr(file)]);
        setState({ status: 'recognizing', progress: 0 });
        const { data } = await worker.recognize(image);
        const text = cleanOcrText(data.text);
        setState(text ? { status: 'done' } : { status: 'empty' });
        return text || null;
      } catch {
        setState({ status: 'error' });
        return null;
      }
    },
    [getWorker],
  );

  return { state, recognize };
}
