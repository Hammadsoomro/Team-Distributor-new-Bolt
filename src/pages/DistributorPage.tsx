import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../contexts/AppContext';
import Layout from '../components/Layout';
import { 
  Target, 
  Plus, 
  Send, 
  Clock, 
  Users, 
  Settings,
  History,
  FileText,
  Zap
} from 'lucide-react';
import { supabase as _supabase, isSupabaseEnabled } from '../lib/supabaseClient';

const DistributorPage: React.FC = () => {
  const {
    user,
    teamMembers,
    distributionQueue,
    distributionHistory,
    distributionSettings,
    setDistributionSettings,
    selectedMemberIds,
    setSelectedMemberIds,
    addToQueue,
    distributeLines,
    deduplicateText
  } = useApp();

  const [inputText, setInputText] = useState('');
  const [deduplicatedLines, setDeduplicatedLines] = useState<string[]>([]);
  const [showSettings, setShowSettings] = useState(false);

  const [dbLines, setDbLines] = useState<string[]>([]);
  const [loadingDbLines, setLoadingDbLines] = useState(false);
  const [timerValue, setTimerValue] = useState<number>(distributionSettings.timeInterval);

  const handleTextChange = async (text: string) => {
    setInputText(text);
    if (text.trim()) {
      const deduplicated = await deduplicateText(text);
      setDeduplicatedLines(deduplicated);
    } else {
      setDeduplicatedLines([]);
    }
  };

  const handleAddToQueue = () => {
    if (deduplicatedLines.length > 0) {
      addToQueue(deduplicatedLines);
      setInputText('');
      setDeduplicatedLines([]);
    }
  };

  const handleDistribute = async () => {
    await distributeLines();
  };

  const availableMembers = teamMembers.filter(member => member.adminId === user?.id);
  const todayHistory = distributionHistory.filter(h => {
    const today = new Date().toDateString();
    return new Date(h.sentAt).toDateString() === today;
  });

  const fetchDbLines = async () => {
    if (!(isSupabaseEnabled && _supabase && user)) {
      // fallback to distinct lines from distributionHistory
      const unique = Array.from(new Set(distributionHistory.map(h => h.line)));
      setDbLines(unique);
      return;
    }

    setLoadingDbLines(true);
    try {
      const { data, error } = await _supabase
        .from('distributions')
        .select('line')
        .eq('admin_id', user.id);

      if (error) {
        console.error('Error fetching db lines:', error);
        const unique = Array.from(new Set(distributionHistory.map(h => h.line)));
        setDbLines(unique);
      } else {
        const unique = Array.from(new Set((data || []).map((r: any) => r.line)));
        setDbLines(unique);
      }
    } catch (err) {
      console.error('Fetch db lines error:', err);
      const unique = Array.from(new Set(distributionHistory.map(h => h.line)));
      setDbLines(unique);
    } finally {
      setLoadingDbLines(false);
    }
  };

  useEffect(() => {
    fetchDbLines();
    // keep timerValue in sync
    setTimerValue(distributionSettings.timeInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Layout>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <motion.h1 
              className="text-3xl font-bold text-gray-900 mb-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              Lead Distributor
            </motion.h1>
            <motion.p 
              className="text-gray-600"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              Manage and distribute leads to your team members
            </motion.p>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-200"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribution Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lines per Member
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={distributionSettings.linesPerMember}
                  onChange={(e) => setDistributionSettings({
                    ...distributionSettings,
                    linesPerMember: parseInt(e.target.value) || 1
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time Interval (seconds)
                </label>
                <select
                  value={distributionSettings.timeInterval}
                  onChange={(e) => setDistributionSettings({
                    ...distributionSettings,
                    timeInterval: parseInt(e.target.value) || 60
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {[1, 15, 30, 60, 120, 150, 200].map((sec) => (
                    <option key={sec} value={sec}>{sec} seconds</option>
                  ))}
                </select>
              </div>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center space-x-2 mb-4">
              <FileText className="h-6 w-6 text-blue-600" />
              <h3 className="text-xl font-bold text-gray-900">Input Leads</h3>
            </div>
            
            <textarea
              value={inputText}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder="Paste your leads here, one per line..."
              className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Lines: {inputText.split('\n').filter(line => line.trim()).length}
              </p>
              <button
                onClick={handleAddToQueue}
                disabled={deduplicatedLines.length === 0}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Add to Queue</span>
              </button>
            </div>
          </motion.div>

          {/* Deduplication Preview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center space-x-2 mb-4">
              <Zap className="h-6 w-6 text-green-600" />
              <h3 className="text-xl font-bold text-gray-900">Deduplicated Preview</h3>
            </div>
            
            <div className="h-64 overflow-y-auto border border-gray-200 rounded-lg p-4 bg-gray-50">
              {deduplicatedLines.length > 0 ? (
                <div className="space-y-2">
                  {deduplicatedLines.map((line, index) => (
                    <div key={index} className="p-2 bg-white rounded border border-gray-200">
                      <span className="text-sm text-gray-600 mr-2">{index + 1}.</span>
                      <span className="text-gray-900">{line}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <div className="text-center">
                    <Zap className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>Deduplicated lines will appear here</p>
                    <p className="text-sm">First 15 unique lines</p>
                  </div>
                </div>
              )}
            </div>
            
            <div className="mt-4 text-sm text-gray-600">
              Unique lines: {deduplicatedLines.length} / 15
            </div>
          </motion.div>
        </div>

        {/* Distribution Queue */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-8 bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <Target className="h-6 w-6 text-purple-600" />
              <h3 className="text-xl font-bold text-gray-900">Distribution Queue</h3>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                {distributionQueue.length} lines in queue
              </span>
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg"
                aria-label="Settings"
              >
                <Settings className="h-5 w-5" />
              </button>
              <button
                onClick={handleDistribute}
                disabled={distributionQueue.length === 0 || availableMembers.length === 0}
                className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="h-4 w-4" />
                <span>Distribute Now</span>
              </button>
            </div>
          </div>

          {/* Two column view: DB lines (left) and Queue lines (right) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-2xl shadow-lg p-4 border border-gray-100">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Database Lines</h4>
              <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg p-3 bg-gray-50">
                {loadingDbLines ? (
                  <div className="text-gray-500 text-center py-6">Loading...</div>
                ) : dbLines.length > 0 ? (
                  <div className="space-y-2">
                    {dbLines.map((line, i) => (
                      <div key={i} className="p-2 bg-white rounded border border-gray-200">
                        <span className="text-sm text-gray-600 mr-2">{i + 1}.</span>
                        <span className="text-gray-900">{line}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <p>No lines in database</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-4 border border-gray-100">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Queue Lines</h4>
              <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg p-3 bg-gray-50">
                {distributionQueue.length > 0 ? (
                  <div className="space-y-2">
                    {distributionQueue.map((line, index) => (
                      <div key={index} className="p-2 bg-white rounded border border-gray-200 flex items-center">
                        <span className="text-sm text-gray-600 mr-2">{index + 1}.</span>
                        <span className="text-gray-900">{line}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <p>No lines in queue</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Prepared / Dedup block with slider and dropdown */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Prepared (Deduplicated)</h3>
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <label className="text-sm text-gray-600">Timer</label>
                  <select
                    value={timerValue}
                    onChange={(e) => {
                      const v = parseInt(e.target.value) || distributionSettings.timeInterval;
                      setTimerValue(v);
                      setDistributionSettings({ ...distributionSettings, timeInterval: v });
                    }}
                    className="px-3 py-1 border border-gray-200 rounded">
                    {[1,10,30,50,120,150,180,200].map(v => (
                      <option key={v} value={v}>{v}s</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center space-x-2">
                  <label className="text-sm text-gray-600">Lines/Send</label>
                  <select
                    value={distributionSettings.linesPerMember}
                    onChange={(e) => setDistributionSettings({ ...distributionSettings, linesPerMember: parseInt(e.target.value) || 1 })}
                    className="px-3 py-1 border border-gray-200 rounded">
                    {[1,3,5,7,10,12,15].map(v => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="h-40 overflow-y-auto border border-gray-200 rounded-lg p-3 bg-gray-50 mb-4">
              {deduplicatedLines.length > 0 ? (
                <div className="space-y-2">
                  {deduplicatedLines.map((line, i) => (
                    <div key={i} className="p-2 bg-white rounded border border-gray-200">
                      <span className="text-sm text-gray-600 mr-2">{i + 1}.</span>
                      <span className="text-gray-900">{line}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-500 py-8">No prepared lines</div>
              )}
            </div>

            <div className="mb-4">
              <div className="flex items-center space-x-2 mb-2">
                <Users className="h-5 w-5 text-gray-600" />
                <span className="font-medium text-gray-900">Team Members</span>
                <span className="text-sm text-gray-500">(select to send)</span>
              </div>

              {availableMembers.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {availableMembers.map(member => (
                    <label key={member.id} className="flex items-center gap-2 p-2 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <input
                        type="checkbox"
                        checked={selectedMemberIds.includes(member.id)}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setSelectedMemberIds(prev => checked ? Array.from(new Set([...prev, member.id])) : prev.filter(id => id !== member.id));
                        }}
                      />
                      <span className="text-gray-900">{member.name}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="text-gray-500 text-sm">No team members available.</div>
              )}
            </div>

            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={handleAddToQueue}
                disabled={deduplicatedLines.length === 0}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                Add to Queue
              </button>

              <button
                onClick={handleDistribute}
                disabled={distributionQueue.length === 0 || availableMembers.length === 0}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                Distribute Now
              </button>
            </div>
          </div>
        </motion.div>

        {/* Distribution History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-8 bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center space-x-2 mb-6">
            <History className="h-6 w-6 text-gray-600" />
            <h3 className="text-xl font-bold text-gray-900">Today's Distribution History</h3>
          </div>

          <div className="overflow-x-auto">
            {todayHistory.length > 0 ? (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Line</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Sent To</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {todayHistory.map((item) => (
                    <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-900">{item.line}</td>
                      <td className="py-3 px-4 text-gray-700">{item.sentTo}</td>
                      <td className="py-3 px-4 text-gray-500">
                        {new Date(item.sentAt).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <History className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No distributions today</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default DistributorPage;
