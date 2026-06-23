import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Package,
  Shield,
  Calendar,
  AlertTriangle,
  Loader2,
  CheckCircle,
  Wrench,
  X,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, getDirectImageUrl } from '../lib/utils';

interface Asset {
  id: number;
  assetNo: string;
  assetName: string;
  AssetName?: string;
  AssetNo?: string;
  model: string;
  status: string;
  category?: { name: string; Name?: string; categoryName?: string };
  Category?: { name: string; Name?: string; categoryName?: string };
  imageUrl?: string;
  expiryDate?: string;
  assetValue?: number;
  description?: string;
}

export default function MyAssets() {
  const { user } = useAuth();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [serviceDetails, setServiceDetails] = useState({
    issueType: 'Repair',
    description: ''
  });

  useEffect(() => {
    const fetchMyAssets = async () => {
      try {
        const response = await api.get('/assets/my-assets');
        setAssets(response.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMyAssets();
  }, []);

  const handleServiceRequest = async () => {
    if (!selectedAsset || !user) return;
    try {
      await api.post('/requests/service', {
        assetId: Number(selectedAsset.id),
        employeeId: Number(user.id),
        issueType: serviceDetails.issueType,
        description: serviceDetails.description
      });
      alert('Support ticket raised successfully!');
      setIsServiceModalOpen(false);
      setSelectedAsset(null);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit service request');
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-6">
        <Loader2 size={48} className="animate-spin text-blue-600" />
        <p className="text-gray-500 font-black tracking-widest uppercase text-xs animate-pulse">Syncing your workstation...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Header */}
      <div className="relative h-64 rounded-[3rem] bg-gray-900 overflow-hidden flex items-center px-12 group">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80"
            alt="My Assets Banner"
            className="w-full h-full object-cover opacity-30 group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>
        </div>

        <div className="relative z-10 space-y-4 max-w-xl">
          <div className="flex items-center gap-2 text-blue-400 bg-blue-400/10 w-fit px-4 py-1 rounded-full border border-blue-400/20">
            <Shield size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Personal Custody</span>
          </div>
          <h1 className="text-4xl font-black text-white leading-tight">My Managed <br /> <span className="text-blue-500">Inventory</span></h1>
          <p className="text-gray-400 text-sm font-medium italic">Overview of all enterprise equipment currently assigned to your profile.</p>
        </div>
      </div>

      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-3">
            <div className="h-8 w-1.5 bg-blue-600 rounded-full"></div>
            Assigned Equipment
          </h2>
          <span className="bg-gray-100 px-4 py-1.5 rounded-full text-[10px] font-black text-gray-400 uppercase tracking-widest">
            {assets.length} TOTAL ITEMS
          </span>
        </div>

        {assets.length === 0 ? (
          <div className="bg-white p-24 rounded-[3rem] text-center border border-dashed border-gray-100 italic">
            <Shield size={80} className="mx-auto text-gray-100 mb-6" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No assets assigned</h3>
            <p className="text-gray-400 max-w-xs mx-auto">Once your requests are approved, your hardware will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {assets.map((asset) => {
              const name = asset.assetName || asset.AssetName;
              const no = asset.assetNo || asset.AssetNo;
              const category = asset.category || asset.Category;
              const categoryName = category?.categoryName || category?.name || category?.Name;

              return (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={asset.id}
                  whileHover={{ y: -8 }}
                  onClick={() => setSelectedAsset(asset)}
                  className="group bg-white rounded-[2.5rem] border border-gray-100 p-8 shadow-sm hover:shadow-2xl transition-all cursor-pointer relative flex flex-col justify-between h-[420px]"
                >
                  <div className="space-y-6">
                    <div className="h-40 bg-gray-50 rounded-[2rem] flex items-center justify-center text-gray-400 overflow-hidden relative border border-gray-50">
                      {asset.imageUrl ? (
                        <img src={getDirectImageUrl(asset.imageUrl)} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={name} referrerPolicy="no-referrer" />
                      ) : (
                        <Package size={48} className="opacity-20 translate-y-2" />
                      )}
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black text-blue-600 uppercase tracking-widest shadow-sm">
                        {categoryName}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{no}</p>
                      <h3 className="text-2xl font-black text-gray-900 group-hover:text-blue-600 transition-colors tracking-tighter leading-tight line-clamp-1">{name}</h3>
                      <p className="text-sm font-medium text-gray-400 italic line-clamp-1">{asset.model}</p>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-50 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center border border-orange-100 group-hover:bg-orange-600 group-hover:text-white transition-colors">
                        <Calendar size={18} />
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Warranty Exp.</p>
                        <p className="text-xs font-black text-gray-900">{asset.expiryDate ? new Date(asset.expiryDate).toLocaleDateString() : 'N/A'}</p>
                      </div>
                    </div>
                    <div className="h-10 w-10 bg-gray-900 text-white rounded-full flex items-center justify-center group-hover:rotate-45 transition-transform">
                      <ArrowRight size={20} />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Asset Detail & Service Modal */}
      <AnimatePresence>
        {selectedAsset && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[3rem] w-full max-w-5xl overflow-hidden shadow-2xl relative flex flex-col lg:flex-row max-h-[90vh]"
            >
              <button
                onClick={() => { setSelectedAsset(null); setIsServiceModalOpen(false); }}
                className="absolute top-6 right-6 h-12 w-12 bg-white/10 backdrop-blur hover:bg-white text-gray-900 lg:text-white lg:hover:text-gray-900 rounded-full flex items-center justify-center z-20 transition-all border border-transparent shadow-lg"
              >
                <X size={24} />
              </button>

              <div className="lg:w-1/2 h-72 lg:h-auto relative bg-gray-100">
                {selectedAsset.imageUrl ? (
                  <img src={getDirectImageUrl(selectedAsset.imageUrl)} className="w-full h-full object-cover" alt={selectedAsset.assetName} referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <Package size={120} />
                  </div>
                )}
                <div className="absolute bottom-10 left-10 p-8 flex flex-col gap-2">
                  <span className="bg-blue-600 text-white px-5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest w-fit shadow-xl">
                    {selectedAsset.assetNo}
                  </span>
                  <h2 className="text-4xl font-black text-white drop-shadow-2xl">{selectedAsset.assetName}</h2>
                </div>
              </div>

              <div className="lg:w-1/2 p-8 lg:p-12 overflow-y-auto space-y-10 bg-white">
                {isServiceModalOpen ? (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                    <button onClick={() => setIsServiceModalOpen(false)} className="text-xs font-black text-blue-600 mb-6 flex items-center gap-2">
                      {"<"} BACK TO DETAILS
                    </button>
                    <h3 className="text-3xl font-black text-gray-900 mb-2">Service Request</h3>
                    <p className="text-gray-500 font-medium italic mb-8">Raising ticket for {selectedAsset.assetName}</p>

                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Issue Type</label>
                        <div className="flex gap-4">
                          {['Repair', 'Malfunction', 'Replacement'].map(type => (
                            <button
                              key={type}
                              onClick={() => setServiceDetails({ ...serviceDetails, issueType: type })}
                              className={cn(
                                "flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border",
                                serviceDetails.issueType === type ? "bg-gray-900 text-white border-black" : "bg-white text-gray-400 border-gray-100"
                              )}
                            >
                              {type}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Problem Description</label>
                        <textarea
                          className="w-full bg-gray-50 border border-gray-100 rounded-[1.5rem] p-4 text-sm font-medium focus:bg-white focus:border-blue-500 transition-all outline-none min-h-[150px]"
                          placeholder="Please detail the exact issue you're facing..."
                          value={serviceDetails.description}
                          onChange={(e) => setServiceDetails({ ...serviceDetails, description: e.target.value })}
                        />
                      </div>

                      <button
                        onClick={handleServiceRequest}
                        disabled={!serviceDetails.description}
                        className="w-full bg-orange-600 text-white font-black py-5 rounded-2xl shadow-xl shadow-orange-100 flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                      >
                        SUBMIT TICKET
                        <Wrench size={20} />
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2"><CreditCard size={12} /> Value</p>
                        <p className="text-2xl font-black text-gray-900 tracking-tighter">₹{(selectedAsset.assetValue || 0).toLocaleString()}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2"><ShieldCheck size={12} /> System Status</p>
                        <p className="text-lg font-black text-blue-600 tracking-tight">Active Custody</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center gap-3 text-gray-900 font-black italic">
                        <Info className="text-blue-500" size={20} />
                        Specifications
                      </div>
                      <p className="text-gray-500 font-medium leading-relaxed italic pr-6 group-hover:text-gray-900 transition-colors">
                        {selectedAsset.description || `${selectedAsset.assetName} (${selectedAsset.model}) is assigned for your professional workflow. Please ensure it is handled with corporate compliance according to industry standards.`}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-4">
                      <div className="bg-gray-50 px-5 py-3 rounded-2xl flex items-center gap-3 border border-gray-100">
                        <Calendar size={18} className="text-blue-500" />
                        <div>
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Onboarding</p>
                          <p className="text-sm font-bold">Verified</p>
                        </div>
                      </div>
                      <div className="bg-gray-50 px-5 py-3 rounded-2xl flex items-center gap-3 border border-gray-100">
                        <ShieldCheck size={18} className="text-green-500" />
                        <div>
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Warranty</p>
                          <p className="text-sm font-bold">{selectedAsset.expiryDate ? new Date(selectedAsset.expiryDate).toLocaleDateString() : 'N/A'}</p>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setIsServiceModalOpen(true)}
                      className="w-full bg-gray-900 text-white py-5 rounded-[1.5rem] font-black tracking-widest shadow-xl flex items-center justify-center gap-3 transition-all hover:bg-orange-600 active:scale-95 group"
                    >
                      REPORT AN ISSUE
                      <Wrench size={20} className="group-hover:rotate-45 transition-transform" />
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
