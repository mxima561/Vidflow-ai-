import { Idea, ScheduledPost, Video } from "../types";

// Initial Mock Data
export const initialIdeas: Idea[] = [
  { id: '1', title: 'AI Automation Trends 2024', description: 'Deep dive into the latest tools.', niche: 'Tech', score: 92, status: 'approved', createdAt: '2024-05-10' },
  { id: '2', title: 'Productivity Hacks for Devs', description: 'VS Code extensions you need.', niche: 'Coding', score: 88, status: 'draft', createdAt: '2024-05-11' },
  { id: '3', title: 'Morning Routine for Success', description: 'How CEOs start their day.', niche: 'Lifestyle', score: 75, status: 'converted', createdAt: '2024-05-09' },
];

export const initialVideos: Video[] = [
  { id: '101', title: 'Morning Routine for Success', status: 'ready', platform: 'tiktok', views: 12050, thumbnailUrl: 'https://picsum.photos/400/600', createdAt: '2024-05-12' },
  { id: '102', title: 'React vs Vue 2024', status: 'generating', platform: 'youtube', views: 0, thumbnailUrl: 'https://picsum.photos/600/400', createdAt: '2024-05-14' },
  { id: '103', title: 'Hidden iPhone Features', status: 'published', platform: 'instagram', views: 45000, thumbnailUrl: 'https://picsum.photos/400/600', createdAt: '2024-05-01' },
];

export const initialSchedule: ScheduledPost[] = [
  { id: 's1', videoId: '101', videoTitle: 'Morning Routine', platform: 'tiktok', date: '2024-05-15', time: '10:00 AM', status: 'scheduled' },
  { id: 's2', videoId: '103', videoTitle: 'iPhone Hacks', platform: 'instagram', date: '2024-05-16', time: '02:00 PM', status: 'scheduled' },
];

export const analyticsData = [
  { name: 'Mon', views: 4000, engagement: 240 },
  { name: 'Tue', views: 3000, engagement: 139 },
  { name: 'Wed', views: 2000, engagement: 980 },
  { name: 'Thu', views: 2780, engagement: 390 },
  { name: 'Fri', views: 1890, engagement: 480 },
  { name: 'Sat', views: 2390, engagement: 380 },
  { name: 'Sun', views: 3490, engagement: 430 },
];
