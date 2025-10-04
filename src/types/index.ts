export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'team_member';
  adminId?: string;
  createdAt: Date;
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

export interface Notification {
  id: string;
  message: string;
  type: 'system' | 'team' | 'distribution';
  timestamp: Date;
  isRead: boolean;
  userId: string;
  priority: 'low' | 'medium' | 'high';
}