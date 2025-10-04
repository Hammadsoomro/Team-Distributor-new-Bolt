import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../contexts/AppContext';
import Layout from '../components/Layout';
import { 
  Inbox, 
  Search, 
  Filter, 
  Mail, 
  MailOpen, 
  Star,
  Archive,
  Trash2,
  Reply
} from 'lucide-react';

interface InboxMessage {
  id: string;
  from: string;
  subject: string;
  preview: string;
  timestamp: string;
  isRead: boolean;
  isStarred: boolean;
  type: 'lead' | 'notification' | 'system';
}

const InboxPage: React.FC = () => {
  const { user } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'unread' | 'starred'>('all');
  const [selectedMessage, setSelectedMessage] = useState<InboxMessage | null>(null);

  // Mock inbox messages
  const [messages, setMessages] = useState<InboxMessage[]>([
    {
      id: '1',
      from: 'Lead Generator',
      subject: 'New Lead Assignment',
      preview: 'You have been assigned 5 new leads to follow up with...',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      isRead: false,
      isStarred: true,
      type: 'lead'
    },
    {
      id: '2',
      from: 'System',
      subject: 'Daily Sales Report',
      preview: 'Your daily sales summary is ready for review...',
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      isRead: true,
      isStarred: false,
      type: 'system'
    },
    {
      id: '3',
      from: 'Team Admin',
      subject: 'Team Meeting Reminder',
      preview: 'Don\'t forget about tomorrow\'s team meeting at 10 AM...',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      isRead: false,
      isStarred: false,
      type: 'notification'
    },
    {
      id: '4',
      from: 'Lead Generator',
      subject: 'Follow-up Required',
      preview: 'Please follow up with the leads assigned yesterday...',
      timestamp: new Date(Date.now() - 172800000).toISOString(),
      isRead: true,
      isStarred: true,
      type: 'lead'
    }
  ]);

  const filteredMessages = messages.filter(message => {
    const matchesSearch = message.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.preview.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = selectedFilter === 'all' ||
                         (selectedFilter === 'unread' && !message.isRead) ||
                         (selectedFilter === 'starred' && message.isStarred);
    
    return matchesSearch && matchesFilter;
  });

  const unreadCount = messages.filter(m => !m.isRead).length;
  const starredCount = messages.filter(m => m.isStarred).length;

  const handleMessageClick = (message: InboxMessage) => {
    setSelectedMessage(message);
    if (!message.isRead) {
      setMessages(prev => prev.map(m => 
        m.id === message.id ? { ...m, isRead: true } : m
      ));
    }
  };

  const toggleStar = (messageId: string) => {
    setMessages(prev => prev.map(m => 
      m.id === messageId ? { ...m, isStarred: !m.isStarred } : m
    ));
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  const getMessageTypeColor = (type: string) => {
    switch (type) {
      case 'lead': return 'text-blue-600';
      case 'notification': return 'text-orange-600';
      case 'system': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <Layout>
      <div className="h-full flex">
        {/* Inbox Sidebar */}
        <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center space-x-3 mb-4">
                <div className="h-10 w-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                  <Inbox className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Inbox</h1>
                  <p className="text-gray-600">Manage your messages</p>
                </div>
              </div>

              {/* Search */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search messages..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Filters */}
              <div className="flex space-x-2">
                <button
                  onClick={() => setSelectedFilter('all')}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    selectedFilter === 'all'
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  All ({messages.length})
                </button>
                <button
                  onClick={() => setSelectedFilter('unread')}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    selectedFilter === 'unread'
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Unread ({unreadCount})
                </button>
                <button
                  onClick={() => setSelectedFilter('starred')}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    selectedFilter === 'starred'
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Starred ({starredCount})
                </button>
              </div>
            </motion.div>
          </div>

          {/* Messages List */}
          <div className="flex-1 overflow-y-auto">
            {filteredMessages.length > 0 ? (
              <div className="space-y-1 p-2">
                {filteredMessages.map((message, index) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    onClick={() => handleMessageClick(message)}
                    className={`p-4 rounded-lg cursor-pointer transition-colors ${
                      selectedMessage?.id === message.id
                        ? 'bg-blue-50 border border-blue-200'
                        : 'hover:bg-gray-50'
                    } ${!message.isRead ? 'bg-blue-25' : ''}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        {message.isRead ? (
                          <MailOpen className="h-4 w-4 text-gray-400" />
                        ) : (
                          <Mail className="h-4 w-4 text-blue-600" />
                        )}
                        <span className={`text-sm font-medium ${getMessageTypeColor(message.type)}`}>
                          {message.from}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleStar(message.id);
                          }}
                          className="p-1 hover:bg-gray-200 rounded"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              message.isStarred
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-400'
                            }`}
                          />
                        </button>
                        <span className="text-xs text-gray-500">
                          {formatTime(message.timestamp)}
                        </span>
                      </div>
                    </div>
                    <h3 className={`font-medium mb-1 ${!message.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                      {message.subject}
                    </h3>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {message.preview}
                    </p>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <Inbox className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No messages found</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Message Content */}
        <div className="flex-1 bg-gray-50">
          {selectedMessage ? (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="h-full flex flex-col"
            >
              {/* Message Header */}
              <div className="bg-white border-b border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{selectedMessage.subject}</h2>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className={`text-sm font-medium ${getMessageTypeColor(selectedMessage.type)}`}>
                        {selectedMessage.from}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(selectedMessage.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <Reply className="h-5 w-5" />
                    </button>
                    <button className="p-2 text-gray-600 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors">
                      <Star className="h-5 w-5" />
                    </button>
                    <button className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors">
                      <Archive className="h-5 w-5" />
                    </button>
                    <button className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Message Body */}
              <div className="flex-1 p-6">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <p className="text-gray-900 leading-relaxed">
                    {selectedMessage.preview}
                  </p>
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <p className="text-gray-700">
                      This is a sample message content. In a real application, this would contain
                      the full message body with proper formatting, attachments, and other features.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <Mail className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Select a message
                </h3>
                <p className="text-gray-600">
                  Choose a message from the inbox to read its content
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default InboxPage;