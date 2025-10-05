import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase as _supabase, isSupabaseEnabled } from '../lib/supabaseClient';
import localDb from '../lib/localDb';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'team_member';
  adminId?: string;
  createdAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  password: string;
  adminId: string;
  todaySales: number;
  weeklySales: number;
  monthlySales: number;
  achievements: {
    silver: number;
    gold: number;
    platinum: number;
    diamond: number;
    ruby: number;
    sapphire: number;
  };
  createdAt: string;
}

export interface DistributionLine {
  id: string;
  content: string;
  distributedTo: string;
  distributedAt: string;
  adminId: string;
}

export interface DistributionHistory {
  id: string;
  line: string;
  sentTo: string;
  sentAt: string;
  adminId: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  timestamp: string;
  teamId: string;
}

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  teamMembers: TeamMember[];
  setTeamMembers: (members: TeamMember[]) => void;
  distributionQueue: string[];
  setDistributionQueue: (queue: string[]) => void;
  distributionHistory: DistributionHistory[];
  setDistributionHistory: (history: DistributionHistory[]) => void;
  chatMessages: ChatMessage[];
  setChatMessages: (messages: ChatMessage[]) => void;
  distributionSettings: {
    linesPerMember: number;
    timeInterval: number; // seconds
  };
  setDistributionSettings: (settings: { linesPerMember: number; timeInterval: number }) => void;
  selectedMemberIds: string[];
  setSelectedMemberIds: (ids: string[]) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  addTeamMember: (member: Omit<TeamMember, 'id' | 'createdAt' | 'adminId'>) => void;
  updateTeamMember: (id: string, updates: Partial<TeamMember>) => void;
  deleteTeamMember: (id: string) => void;
  addToQueue: (lines: string[]) => void;
  distributeLines: () => Promise<void>;
  sendChatMessage: (message: string) => void;
  deduplicateText: (text: string) => Promise<string[]>;
  useBackend: boolean;
  setUseBackend: (b: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [distributionQueue, setDistributionQueue] = useState<string[]>([]);
  const [distributionHistory, setDistributionHistory] = useState<DistributionHistory[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [distributionSettings, setDistributionSettings] = useState({
    linesPerMember: 5,
    timeInterval: 60 // seconds
  });
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  // by default run without backend as requested
  const [useBackend, setUseBackend] = useState(false);

  // Load persisted state from IndexedDB (backend-less mode)
  useEffect(() => {
    const init = async () => {
      try {
        await localDb.init();
        const storedMembers = await localDb.getKV<TeamMember[]>('team_members');
        if (storedMembers) setTeamMembers(storedMembers);

        const storedHistory = await localDb.getKV<DistributionHistory[]>('distribution_history');
        if (storedHistory) setDistributionHistory(storedHistory);

        const storedQueue = await localDb.getKV<string[]>('distribution_queue');
        if (storedQueue) setDistributionQueue(storedQueue);

        const storedUser = await localDb.getKV<User>('app_user');
        if (storedUser) setUser(storedUser);

        const storedSettings = await localDb.getKV<{ linesPerMember: number; timeInterval: number }>('distribution_settings');
        if (storedSettings) setDistributionSettings(storedSettings);
      } catch (err) {
        console.error('Error loading local DB:', err);
      }
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist distributionSettings when changed
  useEffect(() => {
    const persistSettings = async () => {
      try {
        await localDb.setKV('distribution_settings', distributionSettings);
      } catch (err) {
        /* ignore */
      }
    };
    persistSettings();
  }, [distributionSettings]);

  // Simple authentication simulation (fallback when Supabase not configured)
  const simulateAuth = async (email: string, password: string): Promise<User | null> => {
    if (!email || !password) return null;

    // Check for team member credentials in local teamMembers
    const member = teamMembers.find(m => m.email === email && m.password === password);
    if (member) {
      return {
        id: member.id,
        name: member.name,
        email: member.email,
        role: 'team_member',
        adminId: member.adminId,
        createdAt: member.createdAt
      };
    }

    // fallback admin
    if (email === 'admin@example.com' && password === 'admin123') {
      return {
        id: '1',
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'admin',
        createdAt: new Date().toISOString()
      };
    }

    return null;
  };

  const simulateSignup = async (name: string, email: string, password: string): Promise<User | null> => {
    if (!email || !password) return null;
    return {
      id: Date.now().toString(),
      name,
      email,
      role: 'admin',
      createdAt: new Date().toISOString()
    };
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);

    try {
      if (isSupabaseEnabled && _supabase && useBackend) {
        const { data, error } = await _supabase.auth.signInWithPassword({ email, password });
        if (error || !data?.user) {
          console.error('Supabase login error:', error);
          return false;
        }
        const u = data.user;
        const appUser: User = {
          id: u.id,
          name: (u.user_metadata as any)?.name || u.email || 'User',
          email: u.email || '',
          role: 'admin',
          createdAt: new Date().toISOString()
        };
        setUser(appUser);
        try { localStorage.setItem('app_user', JSON.stringify(appUser)); } catch (e) {}
        return true;
      }

      const authUser = await simulateAuth(email, password);
      if (authUser) {
        setUser(authUser);
        try { localStorage.setItem('app_user', JSON.stringify(authUser)); } catch (e) {}
        return true;
      }

      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (name: string, email: string, password: string): Promise<boolean> => {
    setIsLoading(true);

    try {
      if (isSupabaseEnabled && _supabase) {
        const { data, error } = await _supabase.auth.signUp({ email, password, options: { data: { name } } });
        if (error) {
          console.error('Supabase signup error:', error);
          return false;
        }
        // If signUp requires confirmation, user may not be immediately available.
        if (data?.user) {
          const u = data.user;
          const appUser: User = {
            id: u.id,
            name: (u.user_metadata as any)?.name || name || u.email || 'User',
            email: u.email || '',
            role: 'admin',
            createdAt: new Date().toISOString()
          };
          setUser(appUser);
          return true;
        }
        return true;
      }

      const user = await simulateSignup(name, email, password);
      if (user) {
        setUser(user);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Signup error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    if (isSupabaseEnabled && _supabase && useBackend) {
      try {
        await _supabase.auth.signOut();
      } catch (err) {
        console.error('Supabase sign out error:', err);
      }
    }
    setUser(null);
    try { localStorage.removeItem('app_user'); } catch (e) {}
  };

  const addTeamMember = (memberData: Omit<TeamMember, 'id' | 'createdAt' | 'adminId'>) => {
    if (!user || user.role !== 'admin') return;

    const newMember: TeamMember = {
      ...memberData,
      id: Date.now().toString(),
      adminId: user.id,
      todaySales: 0,
      weeklySales: 0,
      monthlySales: 0,
      achievements: {
        silver: 0,
        gold: 0,
        platinum: 0,
        diamond: 0,
        ruby: 0,
        sapphire: 0
      },
      createdAt: new Date().toISOString()
    };

    setTeamMembers(prev => {
      const updated = [...prev, newMember];
      try { localStorage.setItem('team_members', JSON.stringify(updated)); } catch (e) {}
      return updated;
    });
  };

  const updateTeamMember = (id: string, updates: Partial<TeamMember>) => {
    setTeamMembers(prev => {
      const updated = prev.map(member => member.id === id ? { ...member, ...updates } : member);
      try { localStorage.setItem('team_members', JSON.stringify(updated)); } catch (e) {}
      return updated;
    });
  };

  const deleteTeamMember = (id: string) => {
    setTeamMembers(prev => {
      const updated = prev.filter(member => member.id !== id);
      try { localStorage.setItem('team_members', JSON.stringify(updated)); } catch (e) {}
      return updated;
    });
  };

  const deduplicateText = async (text: string): Promise<string[]> => {
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    const uniqueLines = Array.from(new Set(lines));

    // if backend usage is disabled, just dedupe against in-memory queue/history
    if (!(useBackend && isSupabaseEnabled && _supabase && user)) {
      const existingSet = new Set<string>();
      // consider existing distributed lines (history) and current queue
      distributionHistory.forEach(h => existingSet.add(h.line));
      distributionQueue.forEach(q => existingSet.add(q));
      const filtered = uniqueLines.filter(l => !existingSet.has(l));
      return filtered.slice(0, 15);
    }

    try {
      const { data, error } = await _supabase
        .from('distributions')
        .select('line')
        .eq('admin_id', user.id)
        .in('line', uniqueLines);

      if (error) {
        console.error('Supabase dedupe fetch error:', error);
        const existingSet = new Set<string>();
        distributionHistory.forEach(h => existingSet.add(h.line));
        distributionQueue.forEach(q => existingSet.add(q));
        const filtered = uniqueLines.filter(l => !existingSet.has(l));
        return filtered.slice(0, 15);
      }

      const existingSet = new Set((data || []).map((row: any) => row.line));
      // also exclude lines already in the current in-memory queue
      distributionQueue.forEach(q => existingSet.add(q));
      const filtered = uniqueLines.filter(l => !existingSet.has(l));
      return filtered.slice(0, 15);
    } catch (err) {
      console.error('Deduplication error:', err);
      const existingSet = new Set<string>();
      distributionHistory.forEach(h => existingSet.add(h.line));
      distributionQueue.forEach(q => existingSet.add(q));
      const filtered = uniqueLines.filter(l => !existingSet.has(l));
      return filtered.slice(0, 15);
    }
  };

  const addToQueue = (lines: string[]) => {
    setDistributionQueue(prev => {
      const existing = new Set(prev);
      const toAdd = lines.filter(l => !existing.has(l));
      const updated = [...prev, ...toAdd];
      try { localStorage.setItem('distribution_queue', JSON.stringify(updated)); } catch (e) {}
      return updated;
    });
  };

  const distributeLines = async () => {
    if (!user || user.role !== 'admin' || distributionQueue.length === 0 || teamMembers.length === 0) return;

    const { linesPerMember } = distributionSettings;
    const availableMembers = teamMembers
      .filter(member => member.adminId === user.id)
      .filter(member => selectedMemberIds.length === 0 || selectedMemberIds.includes(member.id));

    if (availableMembers.length === 0) return;

    const newHistory: DistributionHistory[] = [];
    let queueIndex = 0;

    availableMembers.forEach(member => {
      for (let i = 0; i < linesPerMember && queueIndex < distributionQueue.length; i++) {
        const line = distributionQueue[queueIndex];
        newHistory.push({
          id: `${Date.now()}-${queueIndex}`,
          line,
          sentTo: member.name,
          sentAt: new Date().toISOString(),
          adminId: user.id
        });
        queueIndex++;
      }
    });

    if (useBackend && isSupabaseEnabled && _supabase && newHistory.length > 0) {
      try {
        const payload = newHistory.map(h => ({
          id: h.id,
          line: h.line,
          sent_to: h.sentTo,
          sent_at: h.sentAt,
          admin_id: h.adminId
        }));
        await _supabase.from('distributions').insert(payload);
      } catch (err) {
        console.error('Supabase insert error:', err);
      }
    }

    setDistributionHistory(prev => {
      const updated = [...prev, ...newHistory];
      try { localStorage.setItem('distribution_history', JSON.stringify(updated)); } catch (e) {}
      return updated;
    });

    setDistributionQueue(prev => {
      const updated = prev.slice(queueIndex);
      try { localStorage.setItem('distribution_queue', JSON.stringify(updated)); } catch (e) {}
      return updated;
    });
  };

  const sendChatMessage = (message: string) => {
    if (!user) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      senderId: user.id,
      senderName: user.name,
      message,
      timestamp: new Date().toISOString(),
      teamId: user.role === 'admin' ? user.id : user.adminId || ''
    };

    setChatMessages(prev => [...prev, newMessage]);
  };

  const value: AppContextType = {
    user,
    setUser,
    teamMembers,
    setTeamMembers,
    distributionQueue,
    setDistributionQueue,
    distributionHistory,
    setDistributionHistory,
    chatMessages,
    setChatMessages,
    distributionSettings,
    setDistributionSettings,
    selectedMemberIds,
    setSelectedMemberIds,
    isLoading,
    setIsLoading,
    login,
    logout,
    signup,
    addTeamMember,
    updateTeamMember,
    deleteTeamMember,
    addToQueue,
    distributeLines,
    sendChatMessage,
    deduplicateText,
    useBackend,
    setUseBackend
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};
