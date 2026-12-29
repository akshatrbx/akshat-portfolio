import { useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Download,
  Edit3,
  Film,
  Loader2,
  Lock,
  LogOut,
  Plus,
  Send,
  Star,
  Trash2,
  Upload,
  X,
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
  isAdminAuthenticated,
  setAdminAuthenticated,
  verifyAdminPassword,
} from '../utils/storage';
import {
  deleteVideoBlob,
  formatFileSize,
  saveVideoBlob,
} from '../utils/videoDb';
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
type SourceMode = 'link' | 'upload';

const PLATFORMS: VideoPlatform[] = [
  'YouTube',
  'Streamable',
  'Google Drive',
  'Veed',
  'X',
  'Upload',
];
const CATEGORIES: VideoCategory[] = ['Combat', 'R6', 'R15', 'Movement', 'Cutscene', 'Showreel'];
const MAX_UPLOAD_BYTES = 250 * 1024 * 1024; // 250 MB safety cap for browser IndexedDB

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
  const [checkingAuth, setCheckingAuth] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('videos');

  // Video CRUD state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [sourceMode, setSourceMode] = useState<SourceMode>('link');
  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState<VideoPlatform>('YouTube');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<VideoCategory>('Combat');
  const [description, setDescription] = useState('');
  const [featured, setFeatured] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFilePreviewUrl, setSelectedFilePreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [savingVideo, setSavingVideo] = useState(false);
  const [videoFeedback, setVideoFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Settings state
  const [webhookInput, setWebhookInput] = useState(settings.discordWebhookUrl);
  const [availabilityInput, setAvailabilityInput] = useState<AvailabilityStatus>(
    settings.availability
  );
  const [settingsSavedMsg, setSettingsSavedMsg] = useState<string | null>(null);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null);

  // Clean up object URL for selected unsaved file preview
  useEffect(() => {
    if (!selectedFile) {
      setSelectedFilePreviewUrl(null);
      return;
    }
    const objUrl = URL.createObjectURL(selectedFile);
    setSelectedFilePreviewUrl(objUrl);
    return () => {
      URL.revokeObjectURL(objUrl);
    };
  }, [selectedFile]);

  // Live preview descriptor for the add/edit video form
  const previewVideo: VideoItem = useMemo(
    () => ({
      id: editingId ?? 'preview',
      title: title.trim() || selectedFile?.name.replace(/\.[^.]+$/, '') || 'Embed Preview',
      platform: sourceMode === 'upload' ? 'Upload' : platform,
      url:
        sourceMode === 'upload'
          ? selectedFile
            ? 'idb://preview'
            : url.trim()
          : url.trim(),
      category,
      description,
      featured,
      isStarterPlaceholder:
        sourceMode === 'upload'
          ? !selectedFile && !url.trim().startsWith('idb://')
          : url.trim().length === 0,
      createdAt: new Date().toISOString(),
    }),
    [editingId, title, selectedFile, sourceMode, platform, url, category, description, featured]
  );

  const parsedPreview = useMemo(
    () =>
      parseVideoEmbed(
        previewVideo.url,
        previewVideo.platform,
        previewVideo.isStarterPlaceholder
      ),
    [previewVideo]
  );

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setCheckingAuth(true);
    const ok = await verifyAdminPassword(passwordInput);
    setCheckingAuth(false);

    if (ok) {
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
    setSourceMode('link');
    setTitle('');
    setPlatform('YouTube');
    setUrl('');
    setCategory('Combat');
    setDescription('');
    setFeatured(false);
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUrlChange = (val: string) => {
    setUrl(val);
    const detected = detectPlatformFromUrl(val);
    if (detected) {
      setPlatform(detected);
    }
  };

  const acceptUploadedFile = (file: File | null | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('video/') && !/\.(mp4|webm|mov|m4v|ogg)$/i.test(file.name)) {
      setVideoFeedback({
        kind: 'err',
        text: 'Please choose a valid video file (.mp4, .webm, .mov, .m4v, or .ogg).',
      });
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setVideoFeedback({
        kind: 'err',
        text: `File is ${formatFileSize(file.size)}. Please keep direct browser uploads under 250 MB.`,
      });
      return;
    }

    setSelectedFile(file);
    setPlatform('Upload');
    setSourceMode('upload');
    setVideoFeedback(null);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    acceptUploadedFile(file);
  };

  const handleSaveVideo = async (e: FormEvent) => {
    e.preventDefault();
    setVideoFeedback(null);

    if (!title.trim()) {
      setVideoFeedback({ kind: 'err', text: 'Title is required.' });
      return;
    }

    setSavingVideo(true);

    try {
      const targetId = editingId ?? `vid-${Date.now()}`;
      let finalUrl = url.trim();
      let finalPlatform: VideoPlatform = sourceMode === 'upload' ? 'Upload' : platform;
      let isPlaceholder = false;
      let localMeta: Pick<VideoItem, 'localFileName' | 'localFileSize' | 'localMimeType'> = {};

      if (sourceMode === 'upload') {
        if (selectedFile) {
          await saveVideoBlob(targetId, selectedFile);
          finalUrl = `idb://${targetId}`;
          finalPlatform = 'Upload';
          localMeta = {
            localFileName: selectedFile.name,
            localFileSize: selectedFile.size,
            localMimeType: selectedFile.type || 'video/mp4',
          };
        } else if (finalUrl.startsWith('idb://')) {
          const existing = videos.find((v) => v.id === editingId);
          localMeta = {
            localFileName: existing?.localFileName,
            localFileSize: existing?.localFileSize,
            localMimeType: existing?.localMimeType,
          };
        } else {
          setVideoFeedback({
            kind: 'err',
            text: 'Select a video file from your PC before saving.',
          });
          setSavingVideo(false);
          return;
        }
      } else {
        isPlaceholder = finalUrl.length === 0;
        // If replacing an uploaded video with a pasted link, clean up the old blob
        if (editingId) {
          const existing = videos.find((v) => v.id === editingId);
          if (existing?.url.startsWith('idb://')) {
            await deleteVideoBlob(existing.url.slice('idb://'.length)).catch(() => {});
          }
        }
      }

      if (editingId) {
        const updated = videos.map((item) => {
          if (item.id === editingId) {
            return {
              ...item,
              title: title.trim(),
              platform: finalPlatform,
              url: finalUrl,
              category,
              description: description.trim(),
              featured,
              isStarterPlaceholder: isPlaceholder,
              metaLabel: isPlaceholder
                ? `${category.toUpperCase()} · ${finalPlatform.toUpperCase()}`
                : sourceMode === 'upload'
                ? `PC UPLOAD · ${formatFileSize(localMeta.localFileSize)}`
                : undefined,
              ...localMeta,
            };
          }
          return featured ? { ...item, featured: false } : item;
        });
        onUpdateVideos(updated);
        setVideoFeedback({ kind: 'ok', text: `Updated "${title.trim()}".` });
      } else {
        const newItem: VideoItem = {
          id: targetId,
          title: title.trim(),
          platform: finalPlatform,
          url: finalUrl,
          category,
          description: description.trim(),
          featured,
          isStarterPlaceholder: isPlaceholder,
          metaLabel: isPlaceholder
            ? `${category.toUpperCase()} · ${finalPlatform.toUpperCase()}`
            : sourceMode === 'upload'
            ? `PC UPLOAD · ${formatFileSize(localMeta.localFileSize)}`
            : undefined,
          ...localMeta,
          createdAt: new Date().toISOString(),
        };
        const base = featured ? videos.map((v) => ({ ...v, featured: false })) : videos;
        onUpdateVideos([newItem, ...base]);
        setVideoFeedback({ kind: 'ok', text: `Added "${newItem.title}".` });
      }

      resetVideoForm();
      window.setTimeout(() => setVideoFeedback(null), 4000);
    } catch (err) {
      setVideoFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to save video.',
      });
    } finally {
      setSavingVideo(false);
    }
  };

  const handleEdit = (item: VideoItem) => {
    setEditingId(item.id);
    const isLocal = item.platform === 'Upload' || item.url.startsWith('idb://');
    setSourceMode(isLocal ? 'upload' : 'link');
    setTitle(item.title);
    setPlatform(item.platform);
    setUrl(item.isStarterPlaceholder ? '' : item.url);
    setCategory(item.category);
    setDescription(item.description);
    setFeatured(item.featured);
    setSelectedFile(null);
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

  const handleDelete = async (id: string) => {
    const target = videos.find((item) => item.id === id);
    if (target?.url.startsWith('idb://')) {
      await deleteVideoBlob(target.url.slice('idb://'.length)).catch(() => {});
    }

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

  // Password Gate Screen (no plaintext password displayed)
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
              Manage showcase videos, direct PC uploads, hero showreel selection,
              Discord webhook URL, availability badge, and recent commission logs.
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
              disabled={checkingAuth}
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#2563EB] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {checkingAuth && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Unlock Dashboard
            </button>
          </form>

          <p className="border-t border-[#1F2632] pt-4 text-[11px] leading-relaxed text-[#7F8B9C]">
            Static GitHub Pages hosting uses client-side verification only. Move auth
            and storage behind a backend API for production multi-device access.
          </p>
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
          Links, settings, and inquiries save in <code className="text-[#A1ABBB]">localStorage</code>;
          videos uploaded directly from your PC save in browser{' '}
          <code className="text-[#A1ABBB]">IndexedDB</code> (up to 250 MB per file).
          For other visitors worldwide to view clips on GitHub Pages, paste a hosted
          YouTube / Streamable / Google Drive / Veed URL.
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

                {/* Source mode switcher: Paste Link vs Upload from PC */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSourceMode('link');
                      if (platform === 'Upload') setPlatform('YouTube');
                      setSelectedFile(null);
                    }}
                    className={`inline-flex items-center justify-center gap-2 rounded-sm border px-4 py-3 text-xs uppercase tracking-wider transition-colors ${
                      sourceMode === 'link'
                        ? 'border-[#3B82F6] bg-[#171C25] text-[#60A5FA]'
                        : 'border-[#1F2632] bg-[#090B0E] text-[#A1ABBB] hover:border-[#2C3545] hover:text-[#F3F5F8]'
                    }`}
                  >
                    <Film className="h-3.5 w-3.5" />
                    Paste Link
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSourceMode('upload');
                      setPlatform('Upload');
                    }}
                    className={`inline-flex items-center justify-center gap-2 rounded-sm border px-4 py-3 text-xs uppercase tracking-wider transition-colors ${
                      sourceMode === 'upload'
                        ? 'border-[#3B82F6] bg-[#171C25] text-[#60A5FA]'
                        : 'border-[#1F2632] bg-[#090B0E] text-[#A1ABBB] hover:border-[#2C3545] hover:text-[#F3F5F8]'
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload from PC
                  </button>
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

                {sourceMode === 'link' ? (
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
                        htmlFor="vidPlatform"
                        className="block text-[11px] uppercase tracking-wider text-[#A1ABBB]"
                      >
                        Platform
                      </label>
                      <select
                        id="vidPlatform"
                        value={platform}
                        onChange={(e) => {
                          const next = e.target.value as VideoPlatform;
                          setPlatform(next);
                          if (next === 'Upload') setSourceMode('upload');
                        }}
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
                ) : (
                  <div className="space-y-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,video/ogg,.mp4,.webm,.mov,.m4v,.ogg"
                      className="hidden"
                      onChange={(e) => acceptUploadedFile(e.target.files?.[0])}
                    />

                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          fileInputRef.current?.click();
                        }
                      }}
                      className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-sm border border-dashed px-6 py-9 text-center transition-colors ${
                        isDragging
                          ? 'border-[#3B82F6] bg-[#171C25]'
                          : 'border-[#2C3545] bg-[#090B0E] hover:border-[#3B82F6]'
                      }`}
                    >
                      <Upload className="h-6 w-6 text-[#7F8B9C]" />
                      {selectedFile ? (
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-[#F3F5F8]">
                            {selectedFile.name}
                          </p>
                          <p className="text-[11px] text-[#60A5FA]">
                            {formatFileSize(selectedFile.size)} · Ready to save
                          </p>
                        </div>
                      ) : url.startsWith('idb://') ? (
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-[#F3F5F8]">
                            Existing PC upload attached
                          </p>
                          <p className="text-[11px] text-[#7F8B9C]">
                            Click or drag a new video file to replace it
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-[#F3F5F8]">
                            Click to choose a video from your PC or drag &amp; drop here
                          </p>
                          <p className="text-[11px] text-[#7F8B9C]">
                            MP4, WebM, MOV, M4V, or OGG (max 250 MB · stored in this browser)
                          </p>
                        </div>
                      )}
                    </div>

                    {selectedFile && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="inline-flex items-center gap-1.5 text-[11px] text-[#A1ABBB] hover:text-[#F3F5F8]"
                      >
                        <X className="h-3 w-3" />
                        Remove selected file
                      </button>
                    )}
                  </div>
                )}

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
                  <p
                    className={`text-xs ${
                      videoFeedback.kind === 'ok' ? 'text-[#60A5FA]' : 'text-[#F3F5F8]'
                    }`}
                  >
                    {videoFeedback.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={savingVideo}
                  className="inline-flex items-center gap-2 rounded-sm bg-[#2563EB] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
                >
                  {savingVideo ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      {editingId ? 'Save Changes' : 'Add Video'}
                    </>
                  )}
                </button>
              </form>

              {/* Live embed preview pane */}
              <div className="space-y-4 rounded-sm border border-[#1F2632] bg-[#12161D] p-7 lg:col-span-5">
                <div className="flex items-center justify-between border-b border-[#1F2632] pb-4">
                  <h3 className="font-display text-lg font-bold text-[#F3F5F8]">
                    Live Preview
                  </h3>
                  <span className="text-[10px] uppercase tracking-wider text-[#7F8B9C]">
                    {selectedFilePreviewUrl || parsedPreview.kind === 'local'
                      ? 'PC Video Ready'
                      : parsedPreview.kind === 'iframe'
                      ? 'Auto-Parsed'
                      : parsedPreview.kind === 'external'
                      ? 'External Link'
                      : 'Waiting for media'}
                  </span>
                </div>

                <VideoFrame
                  video={previewVideo}
                  previewObjectUrl={selectedFilePreviewUrl}
                />

                {parsedPreview.embedUrl && (
                  <div className="space-y-1.5 rounded-sm border border-[#1F2632] bg-[#090B0E] p-3.5 text-[11px]">
                    <p className="uppercase tracking-wider text-[#7F8B9C]">
                      Parsed Embed URL
                    </p>
                    <p className="break-all text-[#A1ABBB]">{parsedPreview.embedUrl}</p>
                  </div>
                )}

                <p className="text-[11px] leading-relaxed text-[#7F8B9C]">
                  Upload MP4/WebM/MOV directly from your PC (stored in this browser via
                  IndexedDB), or paste YouTube (<code className="text-[#A1ABBB]">watch</code>,{' '}
                  <code className="text-[#A1ABBB]">youtu.be</code>,{' '}
                  <code className="text-[#A1ABBB]">shorts</code>), Streamable, Google
                  Drive (<code className="text-[#A1ABBB]">/view</code> →{' '}
                  <code className="text-[#A1ABBB]">/preview</code>), Veed, or X links.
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
                              {item.platform === 'Upload' ? (
                                <Upload className="h-4 w-4" />
                              ) : (
                                <Film className="h-4 w-4" />
                              )}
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
                            {item.platform === 'Upload' && item.localFileSize && (
                              <span className="rounded-sm border border-[#2C3545] bg-[#0D1015] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#A1ABBB]">
                                {formatFileSize(item.localFileSize)}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#A1ABBB]">
                            {item.platform} · {item.category}
                            {item.localFileName ? ` · ${item.localFileName}` : ''}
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
                              onClick={() => void handleDelete(item.id)}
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
                        <td className="px-5 py-4 whitespace-nowrap text-[11px] text-[#7F8B9C]">
                          {new Date(inq.timestamp).toLocaleString()}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-block whitespace-nowrap rounded-sm border px-2.5 py-1 text-[10px] uppercase tracking-wider ${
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
