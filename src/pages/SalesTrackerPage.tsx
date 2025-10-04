import React from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../contexts/AppContext';
import Layout from '../components/Layout';
import { 
  BarChart3, 
  TrendingUp, 
  Award, 
  Star,
  Trophy,
  Crown,
  Gem,
  Diamond
} from 'lucide-react';

const SalesTrackerPage: React.FC = () => {
  const { user, teamMembers } = useApp();

  const achievementIcons = {
    silver: <Award className="h-6 w-6" />,
    gold: <Trophy className="h-6 w-6" />,
    platinum: <Star className="h-6 w-6" />,
    diamond: <Diamond className="h-6 w-6" />,
    ruby: <Gem className="h-6 w-6" />,
    sapphire: <Crown className="h-6 w-6" />
  };

  const achievementColors = {
    silver: 'from-gray-400 to-gray-500',
    gold: 'from-yellow-400 to-yellow-500',
    platinum: 'from-blue-400 to-blue-500',
    diamond: 'from-purple-400 to-purple-500',
    ruby: 'from-red-400 to-red-500',
    sapphire: 'from-indigo-400 to-indigo-500'
  };

  const relevantMembers = user?.role === 'admin' 
    ? teamMembers.filter(member => member.adminId === user.id)
    : teamMembers;

  const totalSales = relevantMembers.reduce((sum, member) => sum + member.monthlySales, 0);
  const avgSales = relevantMembers.length > 0 ? Math.round(totalSales / relevantMembers.length) : 0;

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
            Sales Tracker
          </motion.h1>
          <motion.p 
            className="text-gray-600"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            Track team performance and achievements
          </motion.p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Sales</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{totalSales}</p>
                <p className="text-sm text-green-600 mt-1">+12% this month</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-green-500 to-green-600 text-white">
                <BarChart3 className="h-8 w-8" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Average Sales</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{avgSales}</p>
                <p className="text-sm text-blue-600 mt-1">Per team member</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                <TrendingUp className="h-8 w-8" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Team Members</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{relevantMembers.length}</p>
                <p className="text-sm text-purple-600 mt-1">Active members</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white">
                <Award className="h-8 w-8" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Team Members Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {relevantMembers.length > 0 ? (
            relevantMembers.map((member, index) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300"
              >
                {/* Member Header */}
                <div className="flex items-center space-x-3 mb-4">
                  <div className="h-12 w-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-lg">
                      {member.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{member.name}</h3>
                    <p className="text-sm text-gray-500">{member.email}</p>
                  </div>
                </div>

                {/* Sales Stats */}
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Today Sales</span>
                    <span className="font-semibold text-gray-900">{member.todaySales}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Weekly Sales</span>
                    <span className="font-semibold text-gray-900">{member.weeklySales}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Monthly Sales</span>
                    <span className="font-semibold text-blue-600">{member.monthlySales}</span>
                  </div>
                </div>

                {/* Achievements */}
                <div className="border-t border-gray-200 pt-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Achievements</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(member.achievements).map(([type, count]) => (
                      <div
                        key={type}
                        className={`flex flex-col items-center p-2 rounded-lg bg-gradient-to-r ${achievementColors[type as keyof typeof achievementColors]} text-white`}
                      >
                        {achievementIcons[type as keyof typeof achievementIcons]}
                        <span className="text-xs font-medium mt-1 capitalize">{type}</span>
                        <span className="text-sm font-bold">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Performance Indicator */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Performance</span>
                    <div className="flex items-center space-x-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < Math.min(5, Math.floor(member.monthlySales / 10))
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="col-span-full text-center py-12"
            >
              <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Team Members</h3>
              <p className="text-gray-600">
                {user?.role === 'admin' 
                  ? 'Add team members to start tracking sales performance.'
                  : 'No team members available to display.'
                }
              </p>
            </motion.div>
          )}
        </div>

        {/* Achievement Legend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="mt-8 bg-white rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-lg font-bold text-gray-900 mb-4">Achievement Levels</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Object.entries(achievementIcons).map(([type, icon]) => (
              <div key={type} className="text-center">
                <div className={`inline-flex p-3 rounded-lg bg-gradient-to-r ${achievementColors[type as keyof typeof achievementColors]} text-white mb-2`}>
                  {icon}
                </div>
                <p className="text-sm font-medium text-gray-900 capitalize">{type}</p>
                <p className="text-xs text-gray-500">
                  {type === 'silver' && '10+ sales'}
                  {type === 'gold' && '25+ sales'}
                  {type === 'platinum' && '50+ sales'}
                  {type === 'diamond' && '100+ sales'}
                  {type === 'ruby' && '200+ sales'}
                  {type === 'sapphire' && '500+ sales'}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default SalesTrackerPage;