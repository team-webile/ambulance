import { useQuery } from '@tanstack/react-query';
import { Linking } from 'react-native';
import { api } from '@/lib/api';

/** Company details and legal text from the admin Settings page. Public, so it works signed out. */
export function useAppInfo() {
  return useQuery({ queryKey: ['app-info'], queryFn: () => api.appInfo(), staleTime: 60 * 60 * 1000 });
}

/** Splits admin-entered plain text into paragraphs (a blank line between them). */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function openEmail(address: string, subject?: string) {
  void Linking.openURL(`mailto:${address}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`);
}

export function openPhone(number: string) {
  void Linking.openURL(`tel:${number.replace(/[^\d+]/g, '')}`);
}
