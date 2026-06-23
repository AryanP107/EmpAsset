import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Package,
  ClipboardCheck,
  Clock,
  ArrowRight,
  Search,
  Laptop,
  Armchair,
  Car,
  Smartphone,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalAssets: 0,
    activeRequests: 0,
    pendingAudits: 0,
    serviceNeeded: 0,
    laptopCount:0,
    furnitureCount:0,
    vehicleCount:0,
    accessoriesCount:0
  });

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const assetsRes = await api.get('/assets', { params: { pageSize: 1 } });
        setStats(prev => ({ ...prev, totalAssets: assetsRes.data.totalCount || assetsRes.data.TotalCount }));

        const vehcnt = await api.get('/assets', { params: { categoryId: 4 } });
        setStats(prev => ({ ...prev, vehicleCount: vehcnt.data.totalCount || vehcnt.data.TotalCount }));

        const lapcnt = await api.get('/assets', { params: { categoryId: 1 } });
        setStats(prev => ({ ...prev, laptopCount: lapcnt.data.totalCount || lapcnt.data.TotalCount }));

        const furcnt = await api.get('/assets', { params: { categoryId: 2 } });
        setStats(prev => ({ ...prev, furnitureCount: furcnt.data.totalCount || furcnt.data.TotalCount }));

        const acccnt = await api.get('/assets', { params: { categoryId: 1002 } });
        setStats(prev => ({ ...prev, accessoriesCount: acccnt.data.totalCount || acccnt.data.TotalCount }));


        if (user?.role === 'Admin') {
          const reqsRes = await api.get('/requests/all-borrow-requests', { params: { status: 'Pending', pageSize: 1 } });
          const auditsRes = await api.get('/audit/pending');
          setStats(prev => ({
            ...prev,
            activeRequests: reqsRes.data.totalCount || reqsRes.data.TotalCount,
            pendingAudits: auditsRes.data.length || 0
          }));
        } else {
          // For employees, show their active borrow requests
          const reqsRes = await api.get('/requests/my-borrow-requests',{params:{status : "Pending"}});
          const count = reqsRes.data.totalCount ?? reqsRes.data.TotalCount ?? (Array.isArray(reqsRes.data) ? reqsRes.data.length : 0);
          setStats(prev => ({ ...prev, activeRequests: count }));
        }
      } catch (err) {
        console.error('Error fetching stats', err);
      }
    };
    fetchCounts();
  }, [user]);


  const categories = [
    { name: 'Laptops', icon: Laptop, color: 'text-blue-600', bg: 'bg-blue-50', count: stats.laptopCount - 1 < 0 ? 0 : stats.laptopCount},
    { name: 'Furniture', icon: Armchair, color: 'text-orange-600', bg: 'bg-orange-50', count: stats.furnitureCount - 1 < 0 ? 0 : stats.furnitureCount},
    { name: 'Vehicles', icon: Car, color: 'text-purple-600', bg: 'bg-purple-50', count: stats.vehicleCount - 1 < 0? 0 : stats.vehicleCount},
    { name: 'Accessories', icon: Smartphone, color: 'text-green-600', bg: 'bg-green-50', count: stats.accessoriesCount - 1 < 0 ? 0 : stats.accessoriesCount},
  ];

  return (
    <div className="space-y-12 pb-10">
      {/* Hero Section with Background */}
      <div className="relative overflow-hidden rounded-[3rem] bg-gray-900 h-[450px] flex items-center px-6 md:px-12 group">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80"
            alt="Dashboard Cover"
            className="w-full h-full object-cover opacity-40 scale-105 group-hover:scale-100 transition-transform duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900/60 to-transparent"></div>
        </div>

        <div className="relative z-10 max-w-2xl space-y-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-blue-400 bg-blue-400/10 w-fit px-4 py-1 rounded-full border border-blue-400/20"
          >
            <Sparkles size={14} />
            <span className="text-xs font-bold uppercase tracking-widest">Enterprise Asset Management</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-tight"
          >
            Find the tools you <br className="hidden md:block" />
            need for <span className="text-blue-500">Success.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-gray-300 text-base md:text-lg font-medium max-w-lg leading-relaxed italic"
          >
            Browse high-quality enterprise assets. From high-end workstations to ergonomic furniture, everything is just a request away.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 pt-4"
          >
            <button
              onClick={() => navigate('/assets')}
              className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black shadow-xl shadow-blue-900/40 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 active:scale-95 whitespace-nowrap"
            >
              Browse Inventory
              <ArrowRight size={20} />
            </button>
            <div className="relative group/search flex-1 max-w-sm">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within/search:text-blue-400" size={20} />
              <input
                type="text"
                placeholder="Search inventory..."
                onClick={() => navigate('/assets')}
                className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-gray-400 focus:bg-white/20 focus:border-white/40 transition-all outline-none cursor-pointer"
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { name: 'Available Assets', value: stats.totalAssets, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
          { name: 'Active Req.', value: stats.activeRequests, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50' },
          { name: 'Compliance Checks', value: stats.pendingAudits, icon: ClipboardCheck, color: 'text-green-600', bg: 'bg-green-50' },
        ].map((card, idx) => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            key={card.name}
            className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm flex items-center gap-6 group hover:shadow-lg transition-all cursor-pointer"
          >
            <div className={cn("h-16 w-16 rounded-[1.5rem] flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform", card.bg, card.color)}>
              <card.icon size={28} />
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{card.name}</p>
              <p className="text-3xl font-black text-gray-900 mt-1">{card.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Category Navigation */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
            <div className="h-8 w-1.5 bg-blue-600 rounded-full"></div>
            Popular Categories
          </h2>
          <Link to="/assets" className="text-sm font-black text-blue-600 flex items-center gap-1 group">
            Explore All
            <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 + (idx * 0.1) }}
              onClick={() => navigate(`/assets?category=${cat.name}`)}
              // className="group bg-white p-8 rounded-[3rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer text-center flex flex-col items-center"
              className="group bg-white/80 backdrop-blur-md p-8 rounded-[3rem] border-2 border-white/40 hover:border-blue-400 shadow-lg hover:shadow-2xl hover:shadow-blue-500/20 hover:-translate-y-2 active:scale-95 transition-all cursor-pointer text-center flex flex-col items-center relative overflow-hidden"
            >
              {/* <div className={cn("h-24 w-24 rounded-[2rem] flex items-center justify-center mb-6 shadow-inner transition-colors", cat.bg, cat.color)}>
                <cat.icon size={48} className="group-hover:scale-110 transition-transform duration-500" />
              </div>
              <h3 className="text-xl font-black text-gray-900">{cat.name}</h3>
              <p className="text-sm font-bold text-gray-400 mt-2">{cat.count === 0
                ? "Not Available"
                : cat.count > 10
                  ? "10+ "
                  : cat.count > 5
                    ? "5+ "
                    : `${cat.count}`}{" "}
                {cat.count !== 0 && "Available"}</p> */}
              
              <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                <ChevronRight className="text-blue-500" size={24} />
              </div>

              <div className={cn("h-24 w-24 rounded-[2rem] flex items-center justify-center mb-6 shadow-inner transition-colors", cat.bg, cat.color)}>
                <cat.icon size={48} className="group-hover:scale-110 transition-transform duration-500" />
              </div>
              <h3 className="text-xl font-black text-gray-900">{cat.name}</h3>
              <p className="text-sm font-bold text-gray-400 mt-2">
                {cat.count === 0 ? "Not Available" : cat.count > 10 ? "10+ " : cat.count > 5 ? "5+ " : `${cat.count}`}{" "}
                {cat.count !== 0 && "Available"}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Recent Activity & Support */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-8">
          <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
            <ClipboardCheck className="text-green-500" size={24} />
            Asset Compliance
          </h3>
          <div className="space-y-6">
            <div className="flex gap-5 p-6 rounded-3xl bg-green-50/50 border border-green-100">
              <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center text-green-600 shadow-sm border border-green-50 shrink-0">
                <ClipboardCheck size={24} />
              </div>
              <div>
                <h4 className="font-black text-gray-900">Quarterly Self-Audit</h4>
                <p className="text-sm text-gray-500 mt-1 font-medium italic leading-relaxed">
                  Next verification cycle starts in 12 days. Ensure all your assigned hardware is physically present at your location.
                </p>
              </div>
            </div>

            <div className="flex gap-5 p-6 rounded-3xl bg-blue-50/50 border border-blue-100">
              <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center text-blue-600 shadow-sm border border-blue-50 shrink-0">
                <ArrowRight size={24} />
              </div>
              <div>
                <h4 className="font-black text-gray-900">Exchange Program</h4>
                <p className="text-sm text-gray-500 mt-1 font-medium italic leading-relaxed">
                  Eligible for upgrade? Laptops older than 36 months can now be exchanged for latest workstation models.
                </p>
              </div>
            </div>
          </div>
        </div>

        {user?.role === "Employee" && (<div className="bg-gradient-to-br from-gray-900 to-black p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden flex flex-col justify-between h-full min-h-[400px]">
          <div className="absolute top-0 right-0 p-8 opacity-20">
            <Sparkles size={120} className="text-blue-400 rotate-12" />
          </div>

          <div className="relative z-10">
            <h3 className="text-3xl font-black leading-tight mb-4 tracking-tighter">
              Is your gear <br />
              holding you <span className="text-blue-500">back?</span>
            </h3>
            <p className="text-gray-400 text-lg font-medium leading-relaxed max-w-xs italic mb-8">
              Report malfunctions, request repairs, or ask for professional maintenance support.
            </p>
          </div>

          <button
            onClick={() => navigate('/my-assets')}
            className="relative z-10 w-full bg-white text-black font-black py-5 rounded-2xl hover:bg-blue-600 hover:text-white transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3 shadow-xl group"
          >
            Create Service Ticket
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>)}
      </div>
    </div>
  );
}
