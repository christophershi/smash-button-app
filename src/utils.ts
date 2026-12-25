import * as Crypto from 'expo-crypto';
import { PHONE_HASH_PEPPER } from './config';
import { avatarGradients } from './theme';

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 1).toUpperCase();
  }
  return `${parts[0].slice(0, 1)}${parts[1].slice(0, 1)}`.toUpperCase();
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

export function greetingForHour(hour: number): string {
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 17) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

export function avatarColors(seed: number | string) {
  const value = typeof seed === 'number' ? seed : seed.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return avatarGradients[Math.abs(value) % avatarGradients.length];
}

export function isoDate(year: number, month: number, day: number): string {
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export function ageOnDate(dateOfBirth: string, today = new Date()): number {
  const [year, month, day] = dateOfBirth.split('-').map(Number);
  let age = today.getFullYear() - year;
  const monthNow = today.getMonth() + 1;
  if (monthNow < month || (monthNow === month && today.getDate() < day)) {
    age -= 1;
  }
  return age;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function digitsOnly(phone: string): string {
  return phone.replace(/\D+/g, '');
}

export async function hashPhone(phone: string): Promise<string | null> {
  const digits = digitsOnly(phone);
  if (digits.length < 7 || !PHONE_HASH_PEPPER) {
    return null;
  }
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${PHONE_HASH_PEPPER}${digits}`,
  );
}

export function splitLabel(label: string): { emoji: string; text: string } {
  const trimmed = label.trim();
  const match = trimmed.match(/^(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)\s*(.*)$/u);
  if (match) {
    return { emoji: match[1], text: match[2] };
  }
  return { emoji: '', text: trimmed };
}

export function formatMatchDate(value: string): string {
  const date = new Date(value.replace(' ', 'T'));
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function inviteTokenFromUrl(url: string): string | null {
  const match = url.match(/invite\/([A-Za-z0-9]+)/);
  return match ? match[1] : null;
}
