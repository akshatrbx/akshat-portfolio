import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Edit3,
  Film,
  Loader2,
  Lock,
  LogOut,
  Plus,
  Send,
  Star,
  Trash2,
  AlertCircle,
  Download,
} from 'lucide-react';
import type {
  AvailabilityStatus,
  InquiryLog,
  SiteSettings,
  VideoCategory,
  VideoItem,
  VideoPlatform,
} from '../types';
import {
  detectPlatformFromUrl,
  parseVideoEmbed,
} from '../utils/videoParser';
import { isValidDiscordWebhookUrl, sendTestWebhook } from '../utils/discord';
import {
  getExpectedAdminPassword,
  isAdminAuthenticated,
  setAdminAuthenticated,
} from '../utils/storage';
import { VideoFrame } from './VideoFrame';

interface AdminDashboardProps {
  videos: VideoItem[];
  settings: SiteSettings;
  inquiries: InquiryLog[];
  onBackToSite: () => void;
  onUpdateVideos: (next: VideoItem[]) => void;
  onUpdateSettings: (next: SiteSettings) => void;
  onClearInquiries: () => void;
}

type AdminTab = 'videos' | 'settings' | 'inquiries';

const PLATFORMS: VideoPlatform[] = ['YouTube', 'Streamable', 'Google Drive', 'Veed', 'X'];
const CATEGORIES: VideoCategory[] = ['Combat', 'R6', 'R15', 'Movement', 'Cutscene', 'Showreel'];

export function AdminDashboard({
  videos,
  settings,
  inquiries,
  onBackToSite,
  onUpdateVideos,
  onUpdateSettings,
  onClearInquiries,
}: AdminDashboardProps) {
  const [authed, setAuthed] = useState<boolean>(() => isAdminAuthenticated());
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('videos');

  // Video CRUD state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState<VideoPlatform>('YouTube');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<VideoCategory>('Combat');
  const [description, setDescription] = useState('');
  const [featured, setFeatured] = useState(false);
  const [videoFeedback, setVideoFeedback] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Settings state
  const [webhookInput, setWebhookInput] = useState(settings.discordWebhookUrl);
  const [availabilityInput, setAvailabilityInput] = useState<AvailabilityStatus>(
    settings.availability
  );
  const [settingsSavedMsg, setSettingsSavedMsg] = useState<string | null>(null);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null);

  // Live preview descriptor for the add/edit video form
  const previewVideo: VideoItem = useMemo(
    () => ({
      id: 'preview',
      title: title.trim() || 'Embed Preview',
      platform,
      url: url.trim(),
      category,
      description,
      featured,
      isStarterPlaceholder: url.trim().length === 0,
      createdAt: new Date().toISOString(),
    }),
    [title, platform, url, category, description, featured]
  );

  const parsedPreview = useMemo(
    () => parseVideoEmbed(url, platform, url.trim().length === 0),
    [url, platform]
  );

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const expected = getExpectedAdminPassword();
    if (passwordInput === expected) {
      setAdminAuthenticated(true);
      setAuthed(true);
      setAuthError('');
      setPasswordInput('');
    } else {
      setAuthError('Incorrect password. Please try again.');
    }
  };

  const handleLogout = () => {
    setAdminAuthenticated(false);
    setAuthed(false);
  };

  const resetVideoForm = () => {
    setEditingId(null);
    setTitle('');
    setPlatform('YouTube');
    setUrl('');
    setCategory('Combat');
    setDescription('');
    setFeatured(false);
  };

  const handleUrlChange = (val: string) => {
    setUrl(val);
    const detected = detectPlatformFromUrl(val);
    if (detected) {
      setPlatform(detected);
    }
  };

  const handleSaveVideo = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setVideoFeedback('Title is required.');
      return;
    }

    const cleanUrl = url.trim();
    const isPlaceholder = cleanUrl.length === 0;

    if (editingId) {
      const updated = videos.map((item) => {
        if (item.id === editingId) {
          return {
            ...item,
            title: title.trim(),
            platform,
            url: cleanUrl,
            category,
            description: description.trim(),
            featured,
            isStarterPlaceholder: isPlaceholder,
            metaLabel: isPlaceholder ? `${category.toUpperCase()} · ${platform.toUpperCase()}` : undefined,
          };
        }
        return featured ? { ...item, featured: false } : item;
      });
      onUpdateVideos(updated);
      setVideoFeedback(`Updated "${title.trim()}".`);
    } else {
      const newItem: VideoItem = {
        id: `vid-${Date.now()}`,
        title: title.trim(),
        platform,
        url: cleanUrl,
        category,
        description: description.trim(),
        featured,
        isStarterPlaceholder: isPlaceholder,
        metaLabel: isPlaceholder ? `${category.toUpperCase()} · ${platform.toUpperCase()}` : undefined,
        createdAt: new Date().toISOString(),
      };
      const base = featured ? videos.map((v) => ({ ...v, featured: false })) : videos;
      onUpdateVideos([newItem, ...base]);
      setVideoFeedback(`Added "${newItem.title}".`);
    }

    resetVideoForm();
    window.setTimeout(() => setVideoFeedback(null), 3500);
  };

  const handleEdit = (item: VideoItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setPlatform(item.platform);
    setUrl(item.isStarterPlaceholder ? '' : item.url);
    setCategory(item.category);
    setDescription(item.description);
    setFeatured(item.featured);
    setVideoFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFeatured = (id: string) => {
    const next = videos.map((item) => ({
      ...item,
      featured: item.id === id,
    }));
    onUpdateVideos(next);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= videos.length) return;
    const copy = [...videos];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onUpdateVideos(copy);
  };

  const handleDelete = (id: string) => {
    const next = videos.filter((item) => item.id !== id);
    if (next.length > 0 && !next.some((v) => v.featured)) {
      next[0] = { ...next[0], featured: true };
    }
    onUpdateVideos(next);
    setConfirmDeleteId(null);
    if (editingId === id) resetVideoForm();
  };

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      discordWebhookUrl: webhookInput.trim(),
      availability: availabilityInput,
    });
    setSettingsSavedMsg('Settings saved locally.');
    window.setTimeout(() => setSettingsSavedMsg(null), 3000);
  };

  const handleTestWebhook = async () => {
    setTestResult(null);
    setTestingWebhook(true);
    const result = await sendTestWebhook(webhookInput.trim());
    setTestingWebhook(false);
    setTestResult({
      ok: result.ok,
      msg: result.ok
        ? 'Test embed delivered to Discord! Check your target channel.'
        : result.error ?? 'Failed to send test webhook.',
    });
  };

  const handleExportInquiries = () => {
    const blob = new Blob([JSON.stringify(inquiries, null, 2)], {
      type: 'application/json',
    });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `akshat-inquiries-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(href);
  };

  // Password Gate Screen
  if (!authed) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#090B0E] px-6 py-16">
        <div className="w-full max-w-md space-y-8 rounded-sm border border-[#1F2632] bg-[#12161D] p-8 sm:p-10">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#7F8B9C]">
                <Lock className="h-3.5 w-3.5" />
                Protected Studio Area
              </span>
              <button
                type="button"
                onClick={onBackToSite}
                className="inline-flex items-center gap-1.5 text-[11px] text-[#A1ABBB] transition-colors hover:text-[#60A5FA]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Portfolio
              </button>
            </div>
            <h1 className="font-display text-2xl font-bold text-[#F3F5F8]">
              Admin Sign In
            </h1>
            <p className="text-xs leading-relaxed text-[#A1ABBB]">
              Manage showcase videos, hero showreel selection, Discord webhook URL,
              availability badge, and recent commission logs.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="adminPassword"
                className="block text-[11px] uppercase tracking-wider text-[#A1ABBB]"
              >
                Admin Password
              </label>
              <input
                id="adminPassword"
                type="password"
                autoFocus
                required
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  if (authError) setAuthError('');
                }}
                placeholder="Enter admin password"
                className="w-full rounded-sm border border-[#1F2632] bg-[#090B0E] px-4 py-3 text-xs text-[#F3F5F8] placeholder-[#7F8B9C]/60 focus:border-[#3B82F6] focus:outline-none"
              />
              {authError && (
                <p className="text-[11px] text-[#F3F5F8]">{authError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-sm bg-[#2563EB] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#1D4ED8]"
            >
              Unlock Dashboard
            </button>
          </form>

          <div className="rounded-sm border border-[#1F2632] bg-[#090B0E] p-4 text-[11px] leading-relaxed text-[#7F8B9C]">
            <p className="font-medium text-[#A1ABBB]">Demo / Security Note</p>
            <p className="mt-1">
              Default local demo password:{' '}
              <code className="rounded-sm bg-[#12161D] px-1.5 py-0.5 text-[#F3F5F8]">
                akshat-studio-demo
              </code>{' '}
              (or set <code className="text-[#A1ABBB]">VITE_ADMIN_PASSWORD</code>).
              Before public production deployment, replace this client-side gate and
              webhook call with server-side authentication and an API proxy.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090B0E] text-[#F3F5F8]">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#1F2632] bg-[#0D1015]/95 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-[1280px] items-center justify-between gap-4 px-6 sm:px-8 lg:px-12">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-2 rounded-sm border border-[#1F2632] bg-[#12161D] px-3 py-1.5 text-xs text-[#A1ABBB] transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Site
            </button>
            <span className="hidden h-4 w-px bg-[#2C3545] sm:inline-block" />
            <h1 className="font-display text-lg font-bold text-[#F3F5F8]">
              Studio Admin
            </h1>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-sm border border-[#1F2632] bg-[#12161D] px-3 py-1.5 text-xs text-[#A1ABBB] transition-colors hover:border-[#2C3545] hover:text-[#F3F5F8]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-6 py-12 sm:px-8 lg:px-12 lg:py-16">
        {/* Production reminder */}
        <div className="mb-10 rounded-sm border border-[#1F2632] bg-[#12161D] px-5 py-4 text-[11px] leading-relaxed text-[#7F8B9C]">
          Changes persist in browser <code className="text-[#A1ABBB]">localStorage</code>{' '}
          for immediate live preview. For multi-device public production, connect this
          dashboard to a backend database, real server-side auth, and a webhook proxy.
        </div>

        {/* Admin Tabs */}
        <div className="mb-10 flex flex-wrap gap-2 border-b border-[#1F2632] pb-5">
          {[
            { id: 'videos' as AdminTab, label: `Video Manager (${videos.length})` },
            { id: 'settings' as AdminTab, label: 'Webhook & Availability' },
            { id: 'inquiries' as AdminTab, label: `Inquiries Log (${inquiries.length})` },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-sm border px-4 py-2.5 text-xs uppercase tracking-wider transition-colors ${
                  isActive
                    ? 'border-[#3B82F6] bg-[#171C25] text-[#60A5FA]'
                    : 'border-[#1F2632] bg-[#12161D] text-[#A1ABBB] hover:border-[#2C3545] hover:text-[#F3F5F8]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: VIDEO MANAGER */}
        {activeTab === 'videos' && (
          <div className="space-y-14">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Add / Edit form */}
              <form
                onSubmit={handleSaveVideo}
                className="space-y-5 rounded-sm border border-[#1F2632] bg-[#12161D] p-7 lg:col-span-7"
              >
                <div className="flex items-center justify-between gap-4 border-b border-[#1F2632] pb-4">
                  <h2 className="font-display text-xl font-bold text-[#F3F5F8]">
                    {editingId ? 'Edit Showcase Video' : 'Add New Video'}
                  </h2>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetVideoForm}
                      className="text-xs text-[#A1ABBB] hover:text-[#60A5FA]"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="vidTitle"
                      className="block text-[11px] uppercase tracking-wider text-[#A1ABBB]"
                    >
                      Title *
                    </label>
                    <input
                      id="vidTitle"
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. R6 Katana Combo Reel"
                      className="w-full rounded-sm border border-[#1F2632] bg-[#090B0E] px-4 py-3 text-xs text-[#F3F5F8] placeholder-[#7F8B9C]/60 focus:border-[#3B82F6] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="vidPlatform"
                      className="block text-[11px] uppercase tracking-wider text-[#A1ABBB]"
                    >
                      Platform
                    </label>
                    <select
                      id="vidPlatform"
                      value={platform}
                      onChange={(e) => setPlatform(e.target.value as VideoPlatform)}
                      className="w-full rounded-sm border border-[#1F2632] bg-[#090B0E] px-4 py-3 text-xs text-[#F3F5F8] focus:border-[#3B82F6] focus:outline-none"
                    >
                      {PLATFORMS.map((p) => (
                        <option key={p} value={p} className="bg-[#090B0E]">
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  <div className="space-y-2 sm:col-span-2">
                    <label
                      htmlFor="vidUrl"
                      className="block text-[11px] uppercase tracking-wider text-[#A1ABBB]"
                    >
                      Video URL (Auto-Embeds)
                    </label>
                    <input
                      id="vidUrl"
                      type="url"
                      value={url}
                      onChange={(e) => handleUrlChange(e.target.value)}
                      placeholder="YouTube, Streamable, or Google Drive link..."
                      className="w-full rounded-sm border border-[#1F2632] bg-[#090B0E] px-4 py-3 text-xs text-[#F3F5F8] placeholder-[#7F8B9C]/60 focus:border-[#3B82F6] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="vidCategory"
                      className="block text-[11px] uppercase tracking-wider text-[#A1ABBB]"
                    >
                      Category Tag
                    </label>
                    <select
                      id="vidCategory"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as VideoCategory)}
                      className="w-full rounded-sm border border-[#1F2632] bg-[#090B0E] px-4 py-3 text-xs text-[#F3F5F8] focus:border-[#3B82F6] focus:outline-none"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat} className="bg-[#090B0E]">
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="vidDesc"
                    className="block text-[11px] uppercase tracking-wider text-[#A1ABBB]"
                  >
                    Description
                  </label>
                  <textarea
                    id="vidDesc"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Short technical summary of rig type, frame timing, or systems..."
                    className="w-full rounded-sm border border-[#1F2632] bg-[#090B0E] px-4 py-3 text-xs text-[#F3F5F8] placeholder-[#7F8B9C]/60 focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-sm border border-[#1F2632] bg-[#090B0E] px-4 py-3 text-xs text-[#F3F5F8]">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="h-4 w-4 accent-[#2563EB]"
                  />
                  <span>Set as Featured Hero Showreel</span>
                </label>

                {videoFeedback && (
                  <p className="text-xs text-[#60A5FA]">{videoFeedback}</p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-sm bg-[#2563EB] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#1D4ED8]"
                >
                  <Plus className="h-4 w-4" />
                  {editingId ? 'Save Changes' : 'Add Video'}
                </button>
              </form>

              {/* Live embed preview pane */}
              <div className="space-y-4 rounded-sm border border-[#1F2632] bg-[#12161D] p-7 lg:col-span-5">
                <div className="flex items-center justify-between border-b border-[#1F2632] pb-4">
                  <h3 className="font-display text-lg font-bold text-[#F3F5F8]">
                    Live Embed Preview
                  </h3>
                  <span className="text-[10px] uppercase tracking-wider text-[#7F8B9C]">
                    {parsedPreview.kind === 'iframe'
                      ? 'Auto-Parsed'
                      : parsedPreview.kind === 'external'
                      ? 'External Link'
                      : 'Waiting for URL'}
                  </span>
                </div>

                <VideoFrame video={previewVideo} />

                {parsedPreview.embedUrl && (
                  <div className="space-y-1.5 rounded-sm border border-[#1F2632] bg-[#090B0E] p-3.5 text-[11px]">
                    <p className="uppercase tracking-wider text-[#7F8B9C]">
                      Parsed Embed URL
                    </p>
                    <p className="break-all text-[#A1ABBB]">{parsedPreview.embedUrl}</p>
                  </div>
                )}

                <p className="text-[11px] leading-relaxed text-[#7F8B9C]">
                  Supports YouTube (<code className="text-[#A1ABBB]">watch</code>,{' '}
                  <code className="text-[#A1ABBB]">youtu.be</code>,{' '}
                  <code className="text-[#A1ABBB]">shorts</code>), Streamable, Google
                  Drive (<code className="text-[#A1ABBB]">/view</code> →{' '}
                  <code className="text-[#A1ABBB]">/preview</code>), Veed, and X links.
                </p>
              </div>
            </div>

            {/* Existing video list */}
            <div className="space-y-5">
              <h2 className="font-display text-2xl font-bold text-[#F3F5F8]">
                Manage Existing Videos
              </h2>

              <div className="space-y-3">
                {videos.map((item, idx) => {
                  const parsed = parseVideoEmbed(
                    item.url,
                    item.platform,
                    item.isStarterPlaceholder
                  );
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-5 rounded-sm border border-[#1F2632] bg-[#12161D] p-5 lg:flex-row lg:items-center"
                    >
                      <div className="flex items-start gap-4 sm:items-center">
                        {/* Thumbnail / platform badge */}
                        <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-sm border border-[#1F2632] bg-[#090B0E]">
                          {parsed.thumbnailUrl ? (
                            <img
                              src={parsed.thumbnailUrl}
                              alt={item.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-[#7F8B9C]">
                              <Film className="h-4 w-4" />
                              {item.platform}
                            </div>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-display text-base font-bold text-[#F3F5F8]">
                              {item.title}
                            </p>
                            {item.featured && (
                              <span className="inline-flex items-center gap-1 rounded-sm border border-[#3B82F6]/60 bg-[#171C25] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#60A5FA]">
                                <Star className="h-2.5 w-2.5" />
                                Featured Hero
                              </span>
                            )}
                            {item.isStarterPlaceholder && (
                              <span className="rounded-sm border border-[#2C3545] bg-[#0D1015] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#7F8B9C]">
                                Starter Slot
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#A1ABBB]">
                            {item.platform} · {item.category}
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleMove(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Move ${item.title} up`}
                          className="rounded-sm border border-[#1F2632] bg-[#090B0E] p-2 text-[#A1ABBB] transition-colors hover:border-[#2C3545] hover:text-[#F3F5F8] disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMove(idx, 1)}
                          disabled={idx === videos.length - 1}
                          aria-label={`Move ${item.title} down`}
                          className="rounded-sm border border-[#1F2632] bg-[#090B0E] p-2 text-[#A1ABBB] transition-colors hover:border-[#2C3545] hover:text-[#F3F5F8] disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(item.id)}
                          disabled={item.featured}
                          className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-2 text-[11px] uppercase tracking-wider transition-colors ${
                            item.featured
                              ? 'border-[#3B82F6]/50 bg-[#171C25] text-[#60A5FA]'
                              : 'border-[#1F2632] bg-[#090B0E] text-[#A1ABBB] hover:border-[#3B82F6] hover:text-[#60A5FA]'
                          }`}
                        >
                          <Star className="h-3 w-3" />
                          {item.featured ? 'Featured' : 'Feature'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="inline-flex items-center gap-1.5 rounded-sm border border-[#1F2632] bg-[#090B0E] px-3 py-2 text-[11px] uppercase tracking-wider text-[#A1ABBB] transition-colors hover:border-[#2C3545] hover:text-[#F3F5F8]"
                        >
                          <Edit3 className="h-3 w-3" />
                          Edit
                        </button>

                        {confirmDeleteId === item.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className="rounded-sm bg-[#2563EB] px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-white hover:bg-[#1D4ED8]"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-sm border border-[#1F2632] bg-[#090B0E] px-3 py-2 text-[11px] uppercase tracking-wider text-[#A1ABBB]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="inline-flex items-center gap-1.5 rounded-sm border border-[#1F2632] bg-[#090B0E] px-3 py-2 text-[11px] uppercase tracking-wider text-[#A1ABBB] transition-colors hover:border-[#2C3545] hover:text-[#F3F5F8]"
                          >
                            <Trash2 className="h-3 w-3" />
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: WEBHOOK & AVAILABILITY */}
        {activeTab === 'settings' && (
          <div className="max-w-3xl space-y-8">
            <form
              onSubmit={handleSaveSettings}
              className="space-y-8 rounded-sm border border-[#1F2632] bg-[#12161D] p-7 sm:p-9"
            >
              <div className="space-y-2 border-b border-[#1F2632] pb-5">
                <h2 className="font-display text-2xl font-bold text-[#F3F5F8]">
                  Discord Webhook &amp; Site Status
                </h2>
                <p className="text-xs leading-relaxed text-[#A1ABBB]">
                  Configure where Commission Form submissions are delivered and control
                  the live availability badge across the hero, navbar, and footer.
                </p>
              </div>

              <div className="space-y-3">
                <label
                  htmlFor="webhookUrl"
                  className="block text-[11px] uppercase tracking-wider text-[#A1ABBB]"
                >
                  Discord Webhook URL
                </label>
                <input
                  id="webhookUrl"
                  type="url"
                  value={webhookInput}
                  onChange={(e) => setWebhookInput(e.target.value)}
                  placeholder="https://discord.com/api/webhooks/..."
                  className="w-full rounded-sm border border-[#1F2632] bg-[#090B0E] px-4 py-3 text-xs text-[#F3F5F8] placeholder-[#7F8B9C]/60 focus:border-[#3B82F6] focus:outline-none"
                />
                <p className="text-[11px] text-[#7F8B9C]">
                  Status:{' '}
                  {isValidDiscordWebhookUrl(webhookInput)
                    ? 'Valid Discord webhook format detected.'
                    : 'Not configured (or invalid Discord webhook URL).'}
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-[11px] uppercase tracking-wider text-[#A1ABBB]">
                  Commission Availability Status
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    {
                      value: 'open' as AvailabilityStatus,
                      title: 'Open for Commissions',
                      desc: 'Displays active booking status across navbar, hero, and footer.',
                    },
                    {
                      value: 'closed' as AvailabilityStatus,
                      title: 'Commissions Closed / Waitlist',
                      desc: 'Signals waitlist mode while still accepting inquiries.',
                    },
                  ].map((option) => {
                    const selected = availabilityInput === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setAvailabilityInput(option.value)}
                        className={`rounded-sm border p-5 text-left transition-colors ${
                          selected
                            ? 'border-[#3B82F6] bg-[#171C25]'
                            : 'border-[#1F2632] bg-[#090B0E] hover:border-[#2C3545]'
                        }`}
                      >
                        <p className="font-display text-base font-bold text-[#F3F5F8]">
                          {option.title}
                        </p>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-[#7F8B9C]">
                          {option.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {testResult && (
                <div
                  className={`flex items-start gap-3 rounded-sm border p-4 text-xs ${
                    testResult.ok
                      ? 'border-[#3B82F6] bg-[#171C25] text-[#F3F5F8]'
                      : 'border-[#2C3545] bg-[#171C25] text-[#A1ABBB]'
                  }`}
                >
                  {testResult.ok ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#A1ABBB]" />
                  )}
                  <p>{testResult.msg}</p>
                </div>
              )}

              {settingsSavedMsg && (
                <p className="text-xs text-[#60A5FA]">{settingsSavedMsg}</p>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="submit"
                  className="rounded-sm bg-[#2563EB] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#1D4ED8]"
                >
                  Save Settings
                </button>

                <button
                  type="button"
                  disabled={testingWebhook || !webhookInput.trim()}
                  onClick={handleTestWebhook}
                  className="inline-flex items-center gap-2 rounded-sm border border-[#2C3545] bg-[#171C25] px-5 py-3 text-xs uppercase tracking-wider text-[#F3F5F8] transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA] disabled:opacity-40"
                >
                  {testingWebhook ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Send Test Webhook
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: INQUIRIES LOG */}
        {activeTab === 'inquiries' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-bold text-[#F3F5F8]">
                Recent Inquiries Log
              </h2>
              {inquiries.length > 0 && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleExportInquiries}
                    className="inline-flex items-center gap-2 rounded-sm border border-[#1F2632] bg-[#12161D] px-4 py-2 text-[11px] uppercase tracking-wider text-[#A1ABBB] transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export JSON
                  </button>
                  <button
                    type="button"
                    onClick={onClearInquiries}
                    className="rounded-sm border border-[#1F2632] bg-[#12161D] px-4 py-2 text-[11px] uppercase tracking-wider text-[#7F8B9C] transition-colors hover:border-[#2C3545] hover:text-[#F3F5F8]"
                  >
                    Clear Log
                  </button>
                </div>
              )}
            </div>

            {inquiries.length === 0 ? (
              <div className="rounded-sm border border-[#1F2632] bg-[#12161D] p-12 text-center text-xs text-[#7F8B9C]">
                No commission inquiries logged yet. Submissions from the Commission Form
                will appear here automatically.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-sm border border-[#1F2632] bg-[#12161D]">
                <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#1F2632] bg-[#0D1015] text-[10px] uppercase tracking-[0.16em] text-[#7F8B9C]">
                      <th className="px-5 py-4 font-medium">Discord User</th>
                      <th className="px-5 py-4 font-medium">Type</th>
                      <th className="px-5 py-4 font-medium">Budget</th>
                      <th className="px-5 py-4 font-medium">Timestamp</th>
                      <th className="px-5 py-4 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F2632]">
                    {inquiries.map((inq) => (
                      <tr key={inq.id} className="align-top transition-colors hover:bg-[#171C25]/50">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#F3F5F8]">
                            {inq.discordUsername}
                          </p>
                          <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-[#7F8B9C]">
                            {inq.details}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-[#A1ABBB]">{inq.projectType}</td>
                        <td className="px-5 py-4 text-[#F3F5F8]">
                          {inq.budget || '—'}
                        </td>
                        <td className="px-5 py-4 text-[11px] text-[#7F8B9C] whitespace-nowrap">
                          {new Date(inq.timestamp).toLocaleString()}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-block rounded-sm border px-2.5 py-1 text-[10px] uppercase tracking-wider whitespace-nowrap ${
                              inq.status === 'Sent to Discord'
                                ? 'border-[#3B82F6]/60 bg-[#171C25] text-[#60A5FA]'
                                : 'border-[#2C3545] bg-[#090B0E] text-[#A1ABBB]'
                            }`}
                          >
                            {inq.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
