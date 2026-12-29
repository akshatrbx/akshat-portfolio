import { DEFAULT_SETTINGS, DEFAULT_VIDEOS } from '../data/seed';
import type { InquiryLog, SiteSettings, VideoItem } from '../types';

const KEYS = {
  videos: 'akshat_portfolio_videos_v1',
  settings: 'akshat_portfolio_settings_v1',
  inquiries: 'akshat_portfolio_inquiries_v1',
  adminAuth: 'akshat_portfolio_admin_session_v1',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function loadVideos(): VideoItem[] {
  const data = safeRead<VideoItem[]>(KEYS.videos, DEFAULT_VIDEOS);
  return Array.isArray(data) && data.length > 0 ? data : DEFAULT_VIDEOS;
}

export function saveVideos(videos: VideoItem[]): void {
  safeWrite(KEYS.videos, videos);
}

export function loadSettings(): SiteSettings {
  const envWebhook =
    typeof import.meta.env.VITE_DISCORD_WEBHOOK_URL === 'string'
      ? import.meta.env.VITE_DISCORD_WEBHOOK_URL.trim()
      : '';

  const stored = safeRead<Partial<SiteSettings>>(KEYS.settings, {});
  return {
    discordWebhookUrl:
      typeof stored.discordWebhookUrl === 'string' && stored.discordWebhookUrl.trim().length > 0
        ? stored.discordWebhookUrl
        : envWebhook || DEFAULT_SETTINGS.discordWebhookUrl,
    availability: stored.availability === 'closed' ? 'closed' : 'open',
  };
}

export function saveSettings(settings: SiteSettings): void {
  safeWrite(KEYS.settings, settings);
}

export function loadInquiries(): InquiryLog[] {
  const data = safeRead<InquiryLog[]>(KEYS.inquiries, []);
  return Array.isArray(data) ? data : [];
}

export function saveInquiries(inquiries: InquiryLog[]): void {
  safeWrite(KEYS.inquiries, inquiries);
}

export function isAdminAuthenticated(): boolean {
  try {
    return window.sessionStorage.getItem(KEYS.adminAuth) === 'true';
  } catch {
    return false;
  }
}

export function setAdminAuthenticated(authed: boolean): void {
  try {
    if (authed) {
      window.sessionStorage.setItem(KEYS.adminAuth, 'true');
    } else {
      window.sessionStorage.removeItem(KEYS.adminAuth);
    }
  } catch {
    // Ignore sessionStorage failures
  }
}

export function getExpectedAdminPassword(): string {
  const envPwd =
    typeof import.meta.env.VITE_ADMIN_PASSWORD === 'string'
      ? import.meta.env.VITE_ADMIN_PASSWORD.trim()
      : '';
  return envPwd || 'akshat-studio-demo';
}
