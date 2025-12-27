import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Lightbulb, 
  Video, 
  Calendar, 
  BarChart2, 
  Settings, 
  Plus, 
  Bell, 
  Search,
  Menu,
  X,
  Wand2,
  CheckCircle2,
  Play,
  Share2,
  Loader2,
  MoreVertical,
  Youtube,
  Instagram,
  Linkedin,
  LogOut,
  Zap,
  Lock
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { ViewState, Idea, Video as VideoType, ScheduledPost, UserProfile } from './types';
import { generateIdeas, generateScript } from './services/geminiService';
import { initialSchedule, analyticsData } from './services/store';
import { supabase } from './services/supabaseClient';
import { Session } from '@supabase/supabase-js';

// --- CONSTANTS ---
const CREDIT_COSTS = {
  IDEA_GENERATION: 1,
  SCRIPT_GENERATION: 2,
  VIDEO_GENERATION: 5
};

// --- COMPONENTS ---

const Auth = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        alert('Check your email for the login link!');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center">
            <Video className="w-6 h-6 text-white" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
          {mode === 'signin' ? 'Sign in to your account' : 'Create your account'}
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Or{' '}
          <button 
            onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
            className="font-medium text-indigo-600 hover:text-indigo-500"
          >
            {mode === 'signin' ? 'start your free trial' : 'sign in to existing account'}
          </button>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleAuth}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                Email address
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin w-5 h-5"/> : (mode === 'signin' ? 'Sign in' : 'Sign up')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const Sidebar = ({ currentView, setView, isMobileOpen, setIsMobileOpen, userProfile, onLogout }: { 
  currentView: ViewState; 
  setView: (v: ViewState) => void; 
  isMobileOpen: boolean;
  setIsMobileOpen: (v: boolean) => void;
  userProfile: UserProfile | null;
  onLogout: () => void;
}) => {
  const menuItems: { id: ViewState; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'ideation', label: 'Ideation', icon: Lightbulb },
    { id: 'studio', label: 'Video Studio', icon: Video },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'analytics', label: 'Analytics', icon: BarChart2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white transform transition-transform duration-200 ease-in-out flex flex-col ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center mr-3">
            <Video className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">VidFlow AI</span>
        </div>

        <div className="p-4 space-y-1 flex-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setView(item.id);
                setIsMobileOpen(false);
              }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                currentView === item.id 
                  ? 'bg-indigo-600 text-white' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Credit Usage Box */}
        <div className="px-4 pb-4">
          <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
             <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-slate-200 flex items-center">
                  <Zap className="w-3 h-3 text-yellow-400 mr-1" /> Credits
                </span>
                <span className="text-xs text-slate-400">{userProfile?.credits || 0} remaining</span>
             </div>
             <div className="w-full bg-slate-700 rounded-full h-1.5 mb-3">
                <div 
                  className="bg-indigo-500 h-1.5 rounded-full transition-all" 
                  style={{ width: `${Math.min(((userProfile?.credits || 0) / 100) * 100, 100)}%` }} 
                />
             </div>
             <button className="w-full py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 rounded text-center transition-colors">
                Upgrade to Pro
             </button>
          </div>
        </div>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center space-x-3 p-2 rounded-lg bg-slate-800/50">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-bold">
              {userProfile?.email?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{userProfile?.email}</p>
              <p className="text-xs text-slate-400 truncate capitalize">{userProfile?.plan || 'Free'} Plan</p>
            </div>
            <button onClick={onLogout} className="text-slate-400 hover:text-white">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

const Dashboard = ({ 
  stats, 
  recentVideos 
}: { 
  stats: { totalVideos: number; totalViews: string; scheduled: number };
  recentVideos: VideoType[];
}) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Videos</p>
              <h3 className="text-3xl font-bold text-slate-900 mt-2">{stats.totalVideos}</h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg">
              <Video className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-green-600">
            <span className="font-medium">+12%</span>
            <span className="text-slate-500 ml-1">from last month</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Views</p>
              <h3 className="text-3xl font-bold text-slate-900 mt-2">{stats.totalViews}</h3>
            </div>
            <div className="p-2 bg-indigo-50 rounded-lg">
              <BarChart2 className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-green-600">
            <span className="font-medium">+24.5%</span>
            <span className="text-slate-500 ml-1">from last month</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Scheduled</p>
              <h3 className="text-3xl font-bold text-slate-900 mt-2">{stats.scheduled}</h3>
            </div>
            <div className="p-2 bg-purple-50 rounded-lg">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-slate-500">
            <span>Next post in 2h 15m</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Engagement Overview</h3>
          <div className="h-64">
             <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analyticsData}>
                  <defs>
                    <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="views" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorViews)" />
                </AreaChart>
             </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-900">Recent Videos</h3>
            <button className="text-sm text-indigo-600 font-medium hover:text-indigo-700">View All</button>
          </div>
          <div className="space-y-4">
            {recentVideos.length === 0 ? (
               <div className="text-center py-8 text-slate-400">No videos created yet.</div>
            ) : (
              recentVideos.map((video) => (
                <div key={video.id} className="flex items-center p-3 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-100">
                  <div className="w-16 h-10 bg-slate-200 rounded overflow-hidden flex-shrink-0 relative">
                     {video.thumbnailUrl && <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />}
                     <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                        <Play className="w-4 h-4 text-white opacity-80" />
                     </div>
                  </div>
                  <div className="ml-4 flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-slate-900 truncate">{video.title}</h4>
                    <div className="flex items-center mt-1">
                      <span className={`w-2 h-2 rounded-full mr-2 ${
                        video.status === 'ready' || video.status === 'published' ? 'bg-green-500' : 
                        video.status === 'generating' ? 'bg-yellow-500' : 'bg-slate-300'
                      }`} />
                      <p className="text-xs text-slate-500 capitalize">{video.status}</p>
                      <span className="mx-2 text-slate-300">•</span>
                      <p className="text-xs text-slate-500 capitalize">{video.platform}</p>
                    </div>
                  </div>
                  <div className="text-sm font-medium text-slate-600">
                    {video.views ? video.views.toLocaleString() : '-'}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const Ideation = ({ 
  ideas, 
  setIdeas, 
  onConvertToVideo,
  checkCredits,
  deductCredits
}: { 
  ideas: Idea[]; 
  setIdeas: (ideas: Idea[]) => void;
  onConvertToVideo: (idea: Idea) => void;
  checkCredits: (amount: number) => boolean;
  deductCredits: (amount: number) => Promise<boolean>;
}) => {
  const [niche, setNiche] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!niche) return;
    if (!checkCredits(CREDIT_COSTS.IDEA_GENERATION)) {
      alert("Insufficient credits. Please upgrade your plan.");
      return;
    }

    setIsGenerating(true);
    try {
      const newIdeas = await generateIdeas(niche);
      
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error("No user");

      const dbIdeas = newIdeas.map((item: any) => ({
        user_id: userData.user.id,
        title: item.title,
        description: item.description,
        niche: niche,
        score: item.score,
        status: 'draft'
      }));

      // Deduct credits
      const deducted = await deductCredits(CREDIT_COSTS.IDEA_GENERATION);
      if (!deducted) throw new Error("Failed to process credits");

      // Save to Supabase
      const { data, error } = await supabase
        .from('content_ideas')
        .insert(dbIdeas)
        .select();

      if (error) throw error;

      // Map to frontend type
      const formattedIdeas: Idea[] = data.map((item: any) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        niche: item.niche,
        score: item.score,
        status: item.status,
        createdAt: item.created_at
      }));

      setIdeas([...formattedIdeas, ...ideas]);
    } catch (e: any) {
      console.error(e);
      alert(e.message || "Failed to generate ideas");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-4">
           <h2 className="text-lg font-bold text-slate-900">AI Idea Generator</h2>
           <span className="text-xs font-medium text-slate-500 flex items-center bg-slate-100 px-2 py-1 rounded-full">
              Cost: {CREDIT_COSTS.IDEA_GENERATION} Credit
              <Zap className="w-3 h-3 text-yellow-500 ml-1" />
           </span>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Enter your niche (e.g., Tech, Cooking, Finance)..." 
              className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
            />
          </div>
          <button 
            onClick={handleGenerate}
            disabled={isGenerating || !niche}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium rounded-lg flex items-center justify-center transition-colors shadow-sm"
          >
            {isGenerating ? (
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
            ) : (
              <Wand2 className="w-5 h-5 mr-2" />
            )}
            Generate Ideas
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ideas.map((idea) => (
          <div key={idea.id} className="bg-white p-6 rounded-xl border border-slate-200 hover:shadow-md transition-shadow group flex flex-col h-full">
            <div className="flex justify-between items-start mb-3">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                idea.score > 90 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
              }`}>
                Score: {idea.score}
              </span>
              <button className="text-slate-400 hover:text-slate-600">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">{idea.title}</h3>
            <p className="text-slate-500 text-sm mb-4 flex-1">{idea.description}</p>
            <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-400">{new Date(idea.createdAt).toLocaleDateString()}</span>
              {idea.status === 'draft' ? (
                <button 
                  onClick={() => onConvertToVideo(idea)}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-700 flex items-center"
                >
                  Create Video <Video className="w-4 h-4 ml-1" />
                </button>
              ) : (
                <span className="text-xs font-medium text-green-600 flex items-center">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> In Studio
                </span>
              )}
            </div>
          </div>
        ))}
        
        {ideas.length === 0 && (
          <div className="col-span-full py-12 flex flex-col items-center justify-center text-slate-400">
            <Lightbulb className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-lg font-medium">No ideas yet. Start by generating some!</p>
          </div>
        )}
      </div>
    </div>
  );
};

const VideoStudio = ({ 
  videos, 
  activeVideoId, 
  setVideos,
  onCreateVideo,
  checkCredits,
  deductCredits
}: { 
  videos: VideoType[]; 
  activeVideoId: string | null; 
  setVideos: (v: VideoType[]) => void;
  onCreateVideo: (v: VideoType) => void;
  checkCredits: (amount: number) => boolean;
  deductCredits: (amount: number) => Promise<boolean>;
}) => {
  const [activeTab, setActiveTab] = useState<'script' | 'media' | 'preview'>('script');
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);

  const activeVideo = videos.find(v => v.id === activeVideoId);

  useEffect(() => {
    // Reset state when changing video
    setGenerationProgress(0);
    setIsGeneratingVideo(false);
  }, [activeVideoId]);

  const handleGenerateScript = async () => {
    if (!activeVideo) return;
    if (!checkCredits(CREDIT_COSTS.SCRIPT_GENERATION)) {
       alert("Insufficient credits for script generation.");
       return;
    }

    setIsGeneratingScript(true);
    try {
      const result = await generateScript(activeVideo.title, activeVideo.platform);
      
      const deducted = await deductCredits(CREDIT_COSTS.SCRIPT_GENERATION);
      if (!deducted) throw new Error("Credit processing failed");

      // Update in DB
      const { error } = await supabase
         .from('videos')
         .update({ 
            script_data: result,
            status: 'scripting' 
         })
         .eq('id', activeVideo.id);

      if (error) throw error;

      // Update Local
      const updatedVideos = videos.map(v => v.id === activeVideo.id ? { 
         ...v, 
         status: 'scripting' as const,
         script: result 
      } : v);
      setVideos(updatedVideos);
    } catch (e) {
      console.error(e);
      alert("Failed to generate script");
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!activeVideo) return;
    if (!checkCredits(CREDIT_COSTS.VIDEO_GENERATION)) {
       alert("Insufficient credits for video generation.");
       return;
    }

    setIsGeneratingVideo(true);
    // Optimistic update
    const updatedVideos = videos.map(v => v.id === activeVideo.id ? { ...v, status: 'generating' as const } : v);
    setVideos(updatedVideos);

    try {
       const deducted = await deductCredits(CREDIT_COSTS.VIDEO_GENERATION);
       if (!deducted) throw new Error("Credit processing failed");

       // Simulate progress
       let progress = 0;
       const interval = setInterval(async () => {
         progress += 10;
         setGenerationProgress(progress);
         if (progress >= 100) {
           clearInterval(interval);
           
           const thumbUrl = 'https://picsum.photos/400/600?random=' + Date.now();
           
           // Update DB
           await supabase.from('videos').update({
              status: 'ready',
              thumbnail_url: thumbUrl
           }).eq('id', activeVideo.id);

           setIsGeneratingVideo(false);
           const completedVideos = videos.map(v => v.id === activeVideo.id ? { 
             ...v, 
             status: 'ready' as const, 
             thumbnailUrl: thumbUrl 
           } : v);
           setVideos(completedVideos);
           setActiveTab('preview');
         }
       }, 500);
    } catch(e) {
       console.error(e);
       setIsGeneratingVideo(false);
    }
  };

  if (!activeVideo) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500">
         <Video className="w-16 h-16 mb-4 text-slate-300" />
         <h3 className="text-xl font-bold text-slate-900">Select a project</h3>
         <p className="mb-6">Choose a video from the sidebar or create a new one.</p>
         <button 
           onClick={() => {
              // This relies on the parent's create function which we haven't wired fully to DB in this specific empty state view
              // But strictly following the existing structure:
              const tempId = Date.now().toString(); // Temporary until saved
              // In a real app we'd prompt for title first
           }}
           className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
         >
           Use the + Create button above
         </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-140px)] gap-6">
      {/* Editor Panel */}
      <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{activeVideo.title}</h2>
            <div className="flex items-center space-x-2 mt-1">
               <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded uppercase">{activeVideo.platform}</span>
               <span className="text-xs text-slate-400">ID: {activeVideo.id.slice(0, 8)}...</span>
            </div>
          </div>
          <div className="flex space-x-2">
             <button 
               onClick={() => setActiveTab('script')}
               className={`px-3 py-1.5 text-sm font-medium rounded-md ${activeTab === 'script' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
             >Script</button>
             <button 
                onClick={() => setActiveTab('media')}
                className={`px-3 py-1.5 text-sm font-medium rounded-md ${activeTab === 'media' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
             >Media</button>
              <button 
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1.5 text-sm font-medium rounded-md ${activeTab === 'preview' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
             >Preview</button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'script' && (
             <div className="space-y-6">
                {!activeVideo.script ? (
                   <div className="text-center py-12">
                      <p className="text-slate-500 mb-4">No script generated yet.</p>
                      <button 
                        onClick={handleGenerateScript}
                        disabled={isGeneratingScript}
                        className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center mx-auto"
                      >
                         {isGeneratingScript ? <Loader2 className="animate-spin mr-2 w-4 h-4"/> : <Wand2 className="mr-2 w-4 h-4"/>}
                         Generate AI Script ({CREDIT_COSTS.SCRIPT_GENERATION} Credits)
                      </button>
                   </div>
                ) : (
                  <div className="space-y-4">
                     <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700">Hook (0-3s)</label>
                        <textarea 
                           className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent min-h-[80px]"
                           defaultValue={activeVideo.script.hook}
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700">Main Content</label>
                        <textarea 
                           className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent min-h-[200px]"
                           defaultValue={activeVideo.script.content}
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700">Call to Action</label>
                        <input 
                           type="text"
                           className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                           defaultValue={activeVideo.script.cta}
                        />
                     </div>
                     <div className="pt-4 flex justify-end">
                       <button 
                         onClick={() => setActiveTab('media')}
                         className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                       >
                         Next: Add Media
                       </button>
                     </div>
                  </div>
                )}
             </div>
          )}

          {activeTab === 'media' && (
             <div className="text-center py-12">
                <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                   <Video className="w-8 h-8 text-indigo-600" />
                </div>
                <h3 className="text-lg font-medium text-slate-900 mb-2">Generate Video Scenes</h3>
                <p className="text-slate-500 mb-6 max-w-md mx-auto">
                   Our AI will select stock footage and generate animations based on your script.
                </p>
                <button 
                   onClick={handleGenerateVideo}
                   disabled={isGeneratingVideo || activeVideo.status === 'generating'}
                   className="px-8 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium shadow-lg shadow-indigo-200 disabled:opacity-70 transition-all flex items-center mx-auto"
                >
                   {isGeneratingVideo ? 'Generating...' : `Start Rendering (${CREDIT_COSTS.VIDEO_GENERATION} Credits)`}
                </button>
             </div>
          )}

          {activeTab === 'preview' && (
             <div className="flex flex-col items-center justify-center h-full">
                {activeVideo.status === 'ready' || activeVideo.status === 'published' ? (
                   <div className="relative w-full max-w-sm aspect-[9/16] bg-black rounded-lg overflow-hidden shadow-2xl">
                      <img src={activeVideo.thumbnailUrl} alt="Preview" className="w-full h-full object-cover opacity-80" />
                      <div className="absolute inset-0 flex items-center justify-center">
                         <Play className="w-16 h-16 text-white cursor-pointer hover:scale-110 transition-transform" />
                      </div>
                      <div className="absolute bottom-4 right-4 space-y-2">
                         <button className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30"><Share2 className="w-5 h-5"/></button>
                      </div>
                   </div>
                ) : (
                  <div className="text-slate-400">Video not ready yet.</div>
                )}
             </div>
          )}
        </div>
      </div>

      {/* Progress / Status Panel */}
      <div className="w-full lg:w-80 space-y-4">
        {/* Render Queue Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
           <h3 className="font-semibold text-slate-900 mb-4">Status</h3>
           {isGeneratingVideo || activeVideo.status === 'generating' ? (
              <div className="space-y-3">
                 <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Rendering...</span>
                    <span className="font-medium text-indigo-600">{generationProgress}%</span>
                 </div>
                 <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-indigo-600 h-2 rounded-full transition-all duration-300" style={{width: `${generationProgress}%`}}></div>
                 </div>
                 <p className="text-xs text-slate-400 mt-2">Estimated time remaining: 2 mins</p>
              </div>
           ) : (
              <div className="flex items-center space-x-2 text-green-600">
                 <CheckCircle2 className="w-5 h-5" />
                 <span className="font-medium capitalize">{activeVideo.status}</span>
              </div>
           )}
        </div>

        {/* Project Details */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
           <h3 className="font-semibold text-slate-900 mb-4">Settings</h3>
           <div className="space-y-4">
              <div>
                 <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Aspect Ratio</label>
                 <select className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded text-sm">
                    <option>9:16 (Vertical)</option>
                    <option>16:9 (Horizontal)</option>
                    <option>1:1 (Square)</option>
                 </select>
              </div>
              <div>
                 <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Voice</label>
                 <select className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded text-sm">
                    <option>Adam (Deep, Professional)</option>
                    <option>Sarah (Friendly, Upbeat)</option>
                    <option>ElevenLabs - Custom</option>
                 </select>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const Schedule = ({ posts }: { posts: ScheduledPost[] }) => {
   const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
   return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
         <div className="p-6 border-b border-slate-200 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900">Content Calendar</h2>
            <div className="flex space-x-2">
               <button className="px-3 py-1.5 border border-slate-300 rounded text-sm hover:bg-slate-50">This Week</button>
               <button className="px-3 py-1.5 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700">New Post</button>
            </div>
         </div>
         <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
            {days.map(day => (
               <div key={day} className="py-3 text-center text-sm font-semibold text-slate-600">{day}</div>
            ))}
         </div>
         <div className="grid grid-cols-7 min-h-[500px] divide-x divide-slate-200">
            {Array.from({length: 35}).map((_, i) => {
               const day = i % 7; // simplified logic just for visuals
               // Find posts for this cell (mock logic)
               const hasPost = i === 10 || i === 12 || i === 15; 
               return (
                  <div key={i} className="p-2 min-h-[100px] hover:bg-slate-50 transition-colors relative">
                     <span className="text-xs text-slate-400 absolute top-2 left-2">{i + 1}</span>
                     {hasPost && (
                        <div className="mt-6 p-2 bg-indigo-100 border border-indigo-200 rounded text-xs text-indigo-800 cursor-pointer hover:bg-indigo-200">
                           <div className="flex items-center space-x-1">
                              {i % 2 === 0 ? <Youtube className="w-3 h-3"/> : <Instagram className="w-3 h-3"/>}
                              <span className="font-medium truncate">New Video</span>
                           </div>
                           <div className="text-[10px] opacity-75 mt-1">10:00 AM</div>
                        </div>
                     )}
                  </div>
               )
            })}
         </div>
      </div>
   )
}

// --- MAIN APP COMPONENT ---

const App = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  
  // Auth & Data State
  const [session, setSession] = useState<Session | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [videos, setVideos] = useState<VideoType[]>([]);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Initialize Session
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch Data when Session is active
  useEffect(() => {
    if (session) {
      fetchUserData();
    }
  }, [session]);

  const fetchUserData = async () => {
    setLoadingData(true);
    try {
      // Fetch Profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session?.user.id)
        .single();
      
      if (profile) {
        setUserProfile(profile);
      }

      // Fetch Ideas
      const { data: ideasData } = await supabase
        .from('content_ideas')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (ideasData) {
        setIdeas(ideasData.map((i: any) => ({
          id: i.id,
          title: i.title,
          description: i.description,
          niche: i.niche,
          score: i.score,
          status: i.status,
          createdAt: i.created_at
        })));
      }

      // Fetch Videos
      const { data: videosData } = await supabase
        .from('videos')
        .select('*')
        .order('created_at', { ascending: false });

      if (videosData) {
        const mappedVideos = videosData.map((v: any) => ({
          id: v.id,
          title: v.title,
          status: v.status,
          platform: v.platform,
          thumbnailUrl: v.thumbnail_url,
          views: v.views,
          script: v.script_data,
          createdAt: v.created_at
        }));
        setVideos(mappedVideos);
        if (mappedVideos.length > 0 && !activeVideoId) {
          setActiveVideoId(mappedVideos[0].id);
        }
      }

    } catch (e) {
      console.error("Error fetching data", e);
    } finally {
      setLoadingData(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUserProfile(null);
  };

  const checkCredits = (amount: number): boolean => {
    if (!userProfile) return false;
    return userProfile.credits >= amount;
  };

  const deductCredits = async (amount: number): Promise<boolean> => {
    if (!session?.user) return false;
    const { error } = await supabase.rpc('decrement_credits', {
      amount: amount,
      user_id: session.user.id
    });
    
    // If RPC not available, do manual update (less safe but works for demo)
    // NOTE: In production, use RPC or Database Function to ensure atomicity
    if (error) {
       // Fallback manual update
       const newCredits = (userProfile?.credits || 0) - amount;
       const { error: updateError } = await supabase
         .from('profiles')
         .update({ credits: newCredits })
         .eq('id', session.user.id);
       
       if (updateError) return false;
       setUserProfile(prev => prev ? ({ ...prev, credits: newCredits }) : null);
       return true;
    } else {
       // Refetch profile to be sure
       const { data } = await supabase.from('profiles').select('credits').eq('id', session.user.id).single();
       if (data) setUserProfile(prev => prev ? ({ ...prev, credits: data.credits }) : null);
       return true;
    }
  };

  const handleCreateVideo = async (title: string = 'Untitled Project') => {
    if (!session?.user) return;
    try {
      const { data, error } = await supabase
        .from('videos')
        .insert({
          user_id: session.user.id,
          title: title,
          status: 'draft',
          platform: 'tiktok'
        })
        .select()
        .single();
      
      if (error) throw error;
      
      const newVideo: VideoType = {
        id: data.id,
        title: data.title,
        status: data.status,
        platform: data.platform,
        views: 0,
        createdAt: data.created_at
      };

      setVideos([newVideo, ...videos]);
      setActiveVideoId(newVideo.id);
      setCurrentView('studio');
    } catch (e) {
      console.error("Failed to create video", e);
    }
  };

  const handleCreateVideoFromIdea = async (idea: Idea) => {
    await handleCreateVideo(idea.title);
    // Optionally update idea status to converted in DB
    const { error } = await supabase
      .from('content_ideas')
      .update({ status: 'converted' })
      .eq('id', idea.id);
    
    if (!error) {
       setIdeas(ideas.map(i => i.id === idea.id ? { ...i, status: 'converted' } : i));
    }
  };

  if (!session) {
    return <Auth />;
  }

  if (loadingData && !userProfile) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50">
         <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar 
        currentView={currentView} 
        setView={setCurrentView} 
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        userProfile={userProfile}
        onLogout={handleLogout}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-8 z-10">
          <button 
            className="lg:hidden p-2 text-slate-600"
            onClick={() => setIsMobileOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex-1 max-w-xl mx-auto hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search videos, ideas, or assets..." 
                className="w-full pl-9 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button className="p-2 text-slate-400 hover:text-slate-600 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
            </button>
            <button 
              onClick={() => handleCreateVideo('Untitled Project')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center transition-colors"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Create
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 lg:p-8">
          <div className="max-w-7xl mx-auto">
             <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900 capitalize">{currentView === 'studio' ? 'Video Studio' : currentView}</h1>
                <p className="text-slate-500 text-sm mt-1">
                   {currentView === 'dashboard' && 'Welcome back, here is what is happening with your content.'}
                   {currentView === 'ideation' && 'Generate viral content ideas using AI.'}
                   {currentView === 'studio' && 'Edit script, generate video, and publish.'}
                   {currentView === 'schedule' && 'Manage your content calendar.'}
                </p>
             </div>

             {currentView === 'dashboard' && (
                <Dashboard 
                  stats={{ totalVideos: videos.length, totalViews: '124.5K', scheduled: 3 }}
                  recentVideos={videos.slice(0, 5)}
                />
             )}
             
             {currentView === 'ideation' && (
                <Ideation 
                  ideas={ideas} 
                  setIdeas={setIdeas} 
                  onConvertToVideo={handleCreateVideoFromIdea}
                  checkCredits={checkCredits}
                  deductCredits={deductCredits}
                />
             )}

             {currentView === 'studio' && (
                <VideoStudio 
                  videos={videos}
                  activeVideoId={activeVideoId || (videos.length > 0 ? videos[0].id : null)}
                  setVideos={setVideos}
                  onCreateVideo={(v) => {
                     setVideos([v, ...videos]);
                     setActiveVideoId(v.id);
                  }}
                  checkCredits={checkCredits}
                  deductCredits={deductCredits}
                />
             )}

             {currentView === 'schedule' && (
                <Schedule posts={initialSchedule} />
             )}
             
             {currentView === 'analytics' && (
                <div className="h-96 bg-white rounded-xl border border-slate-200 flex items-center justify-center text-slate-400">
                   Analytics Details Coming Soon
                </div>
             )}
             
             {currentView === 'settings' && (
                <div className="h-96 bg-white rounded-xl border border-slate-200 flex items-center justify-center text-slate-400">
                   Settings Panel Coming Soon
                </div>
             )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
