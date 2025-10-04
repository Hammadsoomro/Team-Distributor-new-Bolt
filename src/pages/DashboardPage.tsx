import React from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../contexts/AppContext';
import Layout from '../components/Layout';
import { 
  Users, 
  Target, 
  BarChart3, 
  MessageCircle, 
  TrendingUp, 
  Clock,
  Award,
  Activity
} from 'lucide-react';

const DashboardPage: React.FC = () => {
  const { user, teamMembers, distributionQueue, distributionHistory, chatMessages } = useApp();

  const stats = [
    {
      title: 'Team Members',
      value: user?.role === 'admin' ? teamMembers.filter(m => m.adminId === user.id).length : teamMembers.length,
      icon: <Users className="h-8 w-8" />,
      color: 'from-blue-500 to-blue-600',
      change: '+2 this week'
    },
    {
      title: 'Queue Lines',
      value: distributionQueue.length,
      icon: <Target className="h-8 w-8" />,
      color: 'from-green-500 to-green-600',
      change: `${distributionQueue.length} pending`
    },
    {
      title: 'Distributed Today',
      value: distributionHistory.filter(h => {
        const today = new Date().toDateString();
        return new Date(h.sentAt).toDateString() === today;
      }).length,
      icon: <Activity className="h-8 w-8" />,
      color: 'from-purple-500 to-purple-600',
      change: '+15% from yesterday'
    },
    {
      title: 'Team Messages',
      value: chatMessages.length,
      icon: <MessageCircle className="h-8 w-8" />,
      color: 'from-orange-500 to-orange-600',
      change: '12 new today'
    }
  ];

  const recentActivity = [
    { action: 'New team member added', time: '2 hours ago', type: 'team' },
    { action: '50 lines distributed', time: '3 hours ago', type: 'distribution' },
    { action: 'Sales target achieved', time: '5 hours ago', type: 'sales' },
    { action: 'Team chat message', time: '1 day ago', type: 'chat' }
  ];

  const topPerformers = teamMembers
    .filter(member => user?.role === 'admin' ? member.adminId === user.id : true)
    .sort((a, b) => b.monthlySales - a.monthlySales)
    .slice(0, 3);

  return (
    <Layout>
      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <motion.h1 
            className="text-3xl font-bold text-gray-900 mb-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            Welcome back, {user?.name}!
          </motion.h1>
          <motion.p 
            className="text-gray-600"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            Here's what's happening with your team today.
          </motion.p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  <p className="text-sm text-green-600 mt-1">{stat.change}</p>
                </div>
                <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.color} text-white`}>
                  {stat.icon}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Recent Activity</h3>
              <Clock className="h-5 w-5 text-gray-400" />
            </div>
            
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-xl">
                  <div className={`p-2 rounded-lg ${
                    activity.type === 'team' ? 'bg-blue-100 text-blue-600' :
                    activity.type === 'distribution' ? 'bg-green-100 text-green-600' :
                    activity.type === 'sales' ? 'bg-purple-100 text-purple-600' :
                    'bg-orange-100 text-orange-600'
                  }`}>
                    {activity.type === 'team' ? <Users className="h-4 w-4" /> :
                     activity.type === 'distribution' ? <Target className="h-4 w-4" /> :
                     activity.type === 'sales' ? <TrendingUp className="h-4 w-4" /> :
                     <MessageCircle className="h-4 w-4" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{activity.action}</p>
                    <p className="text-sm text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Top Performers */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Top Performers</h3>
              <Award className="h-5 w-5 text-gray-400" />
            </div>
            
            <div className="space-y-4">
              {topPerformers.length > 0 ? (
                topPerformers.map((member, index) => (
                  <div key={member.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
                    <div className="flex items-center space-x-3">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center text-white font-bold ${
                        index === 0 ? 'bg-yellow-500' :
                        index === 1 ? 'bg-gray-400' :
                        'bg-orange-500'
                      }`}>
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{member.name}</p>
                        <p className="text-sm text-gray-500">{member.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">{member.monthlySales}</p>
                      <p className="text-sm text-gray-500">Monthly Sales</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No team members yet</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mt-8 bg-white rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {user?.role === 'admin' && (
              <button className="p-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center space-x-3">
                <Target className="h-6 w-6" />
                <span className="font-medium">Open Distributor</span>
              </button>
            )}
            <button className="p-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 flex items-center space-x-3">
              <MessageCircle className="h-6 w-6" />
              <span className="font-medium">Team Chat</span>
            </button>
            <button className="p-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all duration-300 flex items-center space-x-3">
              <BarChart3 className="h-6 w-6" />
              <span className="font-medium">View Analytics</span>
            </button>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default DashboardPage;