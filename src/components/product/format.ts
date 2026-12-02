import { displayECode } from '@/lib/matching/ecode';

export function formatTag(tag: string): string {
  return tag.replace(/^[a-z]{2}:/, '').replace(/-/g, ' ');
}

export function formatAdditive(tag: string): string {
  return displayECode(tag.replace(/^[a-z]{2}:/, ''));
}
