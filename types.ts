export type ViewState = 'dashboard' | 'ideation' | 'studio' | 'schedule' | 'analytics' | 'settings';

export interface UserProfile {
  id: string;
  email: string;
  plan: 'free' | 'pro' | 'business';
  credits: number;
}

export interface Idea {
  id: string;
  title: string;
  description: string;
  niche: string;
  score: number;
  status: 'draft' | 'approved' | 'converted';
  createdAt: string;
}

export interface Video {
  id: string;
  title: string;
  status: 'draft' | 'scripting' | 'generating' | 'ready' | 'published';
  thumbnailUrl?: string;
  platform: 'youtube' | 'tiktok' | 'instagram';
  views?: number;
  script?: { hook: string; content: string; cta: string };
  createdAt: string;
}

export interface ScheduledPost {
  id: string;
  videoId: string;
  videoTitle: string;
  platform: 'youtube' | 'tiktok' | 'instagram' | 'linkedin';
  date: string;
  time: string;
  status: 'scheduled' | 'published' | 'failed';
}

export interface AnalyticsData {
  name: string;
  views: number;
  engagement: number;
}
