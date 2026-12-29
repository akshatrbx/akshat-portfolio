export type VideoPlatform = 'YouTube' | 'Streamable' | 'Google Drive' | 'X' | 'Veed' | 'Upload';

export type VideoCategory = 'Combat' | 'R6' | 'R15' | 'Movement' | 'Cutscene' | 'Showreel';

export interface VideoItem {
  id: string;
  title: string;
  platform: VideoPlatform;
  url: string;
  category: VideoCategory;
  description: string;
  featured: boolean;
  isStarterPlaceholder?: boolean;
  metaLabel?: string;
  localFileName?: string;
  localFileSize?: number;
  localMimeType?: string;
  createdAt: string;
}

export type ProjectCategory = 'Animation' | 'Engineering' | 'Past Credits';

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  category: ProjectCategory;
  visits: number | null;
  visitsFormatted: string;
  description: string;
  note?: string;
  robloxUrl: string | null;
  isFeatured?: boolean;
  isPastVfx?: boolean;
  isPrivateSold?: boolean;
}

export interface PricingTier {
  id: string;
  name: string;
  revShare: string;
  subtitle: string;
  bestFit?: boolean;
  features: string[];
  contractNote: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  context?: string;
}

export interface NetworkContact {
  id: string;
  name: string;
  role: string;
  org?: string;
}

export interface StudioRole {
  id: string;
  organization: string;
  role: string;
  url: string;
  description: string;
  statusLabel: string;
}

export type AvailabilityStatus = 'open' | 'closed';

export interface SiteSettings {
  discordWebhookUrl: string;
  availability: AvailabilityStatus;
}

export interface InquiryLog {
  id: string;
  discordUsername: string;
  robloxLink: string;
  projectType: string;
  budget: string;
  deadline: string;
  details: string;
  timestamp: string;
  status: 'Sent to Discord' | 'Logged (No Webhook)' | 'Webhook Failed';
  errorMessage?: string;
}

export interface ParsedVideoEmbed {
  kind: 'iframe' | 'external' | 'local' | 'placeholder';
  embedUrl: string | null;
  externalUrl: string | null;
  detectedPlatform: VideoPlatform | null;
  videoId: string | null;
  thumbnailUrl: string | null;
  localBlobKey?: string | null;
}
