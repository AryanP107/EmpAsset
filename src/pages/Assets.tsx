import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import {
  Search,
  Filter,
  ArrowUpDown,
  Plus,
  Box,
  Package,
  AlertCircle,
  Loader2,
  X,
  Wrench,
  Info,
  Calendar,
  CreditCard,
  ShieldCheck,
  Laptop,
  Armchair,
  Car,
  Smartphone,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { cn, getDirectImageUrl } from '../lib/utils';
import Pagination from '../components/common/Pagination';
import { useSearchParams } from 'react-router-dom';

interface Asset {
  id: number;
  assetNo: string;
  assetName: string;
  model: string;
  assetValue: number;
  status: string;
  imageUrl?: string;
  description?: string;
  manufacturingDate?: string;
  expiryDate?: string;
  categoryId?: number;
}

export default function Assets() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Pagination/Filter states
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [totalCount, setTotalCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || '');

  const [categories, setCategories] = useState<any[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [myAssetIds, setMyAssetIds] = useState<number[]>([]);

  // Create Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newAsset, setNewAsset] = useState({
    assetNo: '',
    assetName: '',
    categoryId: 1,
    model: '',
    manufacturingDate: '',
    expiryDate: '',
    assetValue: 0,
    status: 'Available',
    imageUrl: '',
    description: ''
  });

  // Service Request State
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [serviceDetails, setServiceDetails] = useState({
    issueType: 'Repair',
    description: ''
  });

  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data || []);
      if (response.data?.length > 0 && !newAsset.categoryId) {
        setNewAsset(prev => ({ ...prev, categoryId: response.data[0].id }));
      }
    } catch (err) {
      console.error('Failed to fetch categories');
    }
  };

  const fetchMyAssetIds = async () => {
    if (user?.role !== 'Employee') return;
    try {
      const response = await api.get('/assets/my-assets');
      const ids = response.data.map((a: any) => a.id);
      setMyAssetIds(ids);
    } catch (err) {
      console.error('Failed to fetch my assets', err);
    }
  };

  const fetchAssets = async () => {
    setIsLoading(true);
    try {
      const cat = categories.find(c => c.name === activeCategory);
      const response = await api.get('/assets', {
        params: {
          pageNumber: page,
          pageSize: pageSize,
          status: statusFilter || undefined,
          categoryId: cat?.id || undefined,
          sortBy: sortBy || undefined
        }
      });

      let items = response.data.assets || response.data.Assets || [];

      // Client-side search for better predictive feel
      if (searchTerm) {
        items = items.filter((a: Asset) =>
          a.assetName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          a.assetNo.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      setAssets(items);
      setTotalCount(response.data.totalCount || response.data.TotalCount || 0);

      // Populate suggestions based on current search or popular items
      if (searchTerm.length >= 2) {
        const uniqueNames = Array.from(new Set(items.map((a: Asset) => a.assetName).slice(0, 5))) as string[];
        setSuggestions(uniqueNames);
        setShowSuggestions(true);
      } else {
        setShowSuggestions(false);
      }

    } catch (err) {
      setError('Failed to load assets. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Sanitize payload: replace empty strings with null for dates and ensure numbers
      const payload = {
        ...newAsset,
        categoryId: Number(newAsset.categoryId),
        manufacturingDate: newAsset.manufacturingDate || null,
        expiryDate: newAsset.expiryDate || null,
        description: newAsset.description || null,
        imageUrl: newAsset.imageUrl || null
      };

      await api.post('/assets', payload);
      setIsModalOpen(false);
      setNewAsset({
        assetNo: '',
        assetName: '',
        categoryId: categories.length > 0 ? categories[0].id : 1,
        model: '',
        manufacturingDate: '',
        expiryDate: '',
        assetValue: 0,
        status: 'Available',
        imageUrl: '',
        description: ''
      });
      fetchAssets();
    } catch (err: any) {
      console.error('Error creating asset:', err.response?.data || err.message);
      alert('Failed to create asset. Please check the data.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchMyAssetIds();
  }, [user]);

  useEffect(() => {
    fetchAssets();
  }, [page, pageSize, statusFilter, sortBy, activeCategory, searchTerm, categories]);

  const handleBorrowRequest = async (assetId: number) => {
    try {
      await api.post('/requests/borrow', { assetId });
      alert('Borrowing request submitted successfully!');
      setSelectedAsset(null);
      fetchAssets();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit request');
    }
  };

  const handleServiceRequest = async () => {
    if (!selectedAsset || !user) return;
    try {
      await api.post('/requests/service', {
        assetId: Number(selectedAsset.id),
        employeeId: Number(user.id),
        issueType: serviceDetails.issueType,
        description: serviceDetails.description
      });
      alert('Service request raised successfully!');
      setIsServiceModalOpen(false);
      setSelectedAsset(null);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit service request');
    }
  };

  const categoryIcons: Record<string, any> = {
    'Laptop': Laptop,
    'Furniture': Armchair,
    'Car': Car,
    'Gadgets': Smartphone
  };

  return (
    <div className="space-y-10 pb-12">
      {/* Hero Header */}
      <div className="relative h-64 rounded-[3rem] bg-gray-900 overflow-hidden flex items-center px-12 group">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80"
            alt="Inventory Banner"
            className="w-full h-full object-cover opacity-30 group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>
        </div>

        <div className="relative z-10 space-y-4 max-w-xl">
          <div className="flex items-center gap-2 text-blue-400 bg-blue-400/10 w-fit px-4 py-1 rounded-full border border-blue-400/20">
            <Sparkles size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Enterprise Catalog</span>
          </div>
          <h1 className="text-4xl font-black text-white leading-tight">Explore Enterprise <br /> Resource <span className="text-blue-500">Inventory</span></h1>
          <p className="text-gray-400 text-sm font-medium italic">Discover top-tier assets tailored for your productivity needs.</p>
        </div>

        {user?.role === 'Admin' && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="absolute bottom-10 right-10 flex items-center gap-2 bg-blue-600 text-white px-6 py-4 rounded-2xl hover:bg-blue-700 transition-all shadow-2xl shadow-blue-500/20 font-black text-sm active:scale-95 group"
          >
            <Plus size={20} className="group-hover:rotate-90 transition-transform" />
            <span>REGISTER NEW ASSET</span>
          </button>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Category Sidebar */}
        <div className="lg:w-72 shrink-0 space-y-8">
          <div>
            <h3 className="text-xs font-black text-gray-200 uppercase tracking-widest mb-6 px-1">Browse Categories</h3>
            <div className="space-y-3">
              <button
                onClick={() => { setActiveCategory(''); setSearchParams({}); }}
                className={cn(
                  "w-full flex items-center gap-4 p-4 rounded-2xl font-black text-sm transition-all border",
                  activeCategory === '' ? "bg-blue-600 text-white border-blue-700 shadow-xl shadow-blue-100" : "bg-white text-gray-500 border-gray-100 hover:border-gray-300"
                )}
              >
                <Box size={20} />
                <span>All Inventory</span>
                <ArrowRight size={16} className="ml-auto opacity-40" />
              </button>
              {categories.map((cat) => {
                const Icon = categoryIcons[cat.name] || Package;
                return (
                  <button
                    key={cat.id}
                    onClick={() => { setActiveCategory(cat.name); setSearchParams({ category: cat.name }); }}
                    className={cn(
                      "w-full flex items-center gap-4 p-4 rounded-2xl font-black text-sm transition-all border",
                      activeCategory === cat.name ? "bg-blue-600 text-white border-blue-700 shadow-xl shadow-blue-100" : "bg-white text-gray-500 border-gray-100 hover:border-gray-300"
                    )}
                  >
                    <Icon size={20} />
                    <span>{cat.name}</span>
                    <ArrowRight size={16} className="ml-auto opacity-40 transition-transform group-hover:translate-x-1" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-gray-50 p-6 rounded-[2.5rem] border border-gray-100 space-y-4">
            <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Quick Filters</h4>
            <div className="space-y-2">
              {['Available', 'Allocated'].map(s => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
                  className={cn(
                    "w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all border border-transparent",
                    statusFilter === s ? "bg-white text-blue-600 shadow-sm border-gray-200" : "text-gray-500 hover:bg-white/50"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Assets Results */}
        <div className="flex-1 space-y-6">
          {/* Search & Sort Header */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
              <input
                type="text"
                placeholder="Predictive search by name or serial..."
                className="w-full bg-white border border-gray-100 rounded-[1.5rem] py-4 pl-12 pr-4 shadow-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 outline-none font-medium transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              />
              <AnimatePresence>
                {showSuggestions && suggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 z-30 overflow-hidden"
                  >
                    {suggestions.map((s, i) => (
                      <button
                        key={i}
                        onClick={() => { setSearchTerm(s); setShowSuggestions(false); }}
                        className="w-full text-left px-5 py-4 text-sm font-bold text-gray-900 border-b border-gray-50 last:border-0 hover:bg-blue-50 transition-colors flex items-center gap-3"
                      >
                        <Search size={14} className="text-blue-500" />
                        {s}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex gap-4">
              <div className="bg-white p-1 rounded-2xl shadow-sm border border-gray-100 flex gap-1">
                {['', 'expirydate', 'manufacturingdate'].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setSortBy(opt)}
                    className={cn(
                      "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                      sortBy === opt ? "bg-gray-900 text-white shadow-lg" : "text-gray-400 hover:bg-gray-50"
                    )}
                  >
                    {opt === '' ? 'Default' : opt === 'expirydate' ? 'Warranty' : 'Mfg Date'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Grid */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-32 gap-6">
              <div className="relative">
                <Loader2 size={64} className="animate-spin text-blue-600" />
                <Sparkles size={24} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-orange-400 animate-pulse" />
              </div>
              <p className="text-gray-500 font-bold text-lg animate-pulse italic">Scanning global inventory...</p>
            </div>
          ) : assets.length === 0 ? (
            <div className="bg-white p-24 rounded-[3rem] text-center border border-dashed border-gray-100 italic">
              <Package size={80} className="mx-auto text-gray-100 mb-6" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">No matching assets</h3>
              <p className="text-gray-400 max-w-xs mx-auto">Try adjusting your filters or search terms for better results.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {assets.map((asset) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={asset.id}
                  whileHover={{ y: -8 }}
                  onClick={() => setSelectedAsset(asset)}
                  className="group bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm hover:shadow-2xl transition-all cursor-pointer flex flex-col relative"
                >
                  <div className="h-56 bg-gray-50 relative overflow-hidden">
                    {asset.imageUrl ? (
                      <img
                        src={getDirectImageUrl(asset.imageUrl)}
                        alt={asset.assetName}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-200">
                        <Package size={64} />
                      </div>
                    )}
                    <div className={cn(
                      "absolute top-5 right-5 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl",
                      asset.status === 'Available' ? "bg-white/90 text-green-600 backdrop-blur" :
                        asset.status === 'Allocated' ? "bg-white/90 text-blue-600 backdrop-blur" : "bg-white/90 text-orange-600 backdrop-blur"
                    )}>
                      {asset.status}
                    </div>
                  </div>

                  <div className="p-8 space-y-4 flex-1">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{asset.assetNo}</p>
                      <h3 className="text-xl font-black text-gray-900 tracking-tight group-hover:text-blue-600 transition-colors leading-tight">
                        {asset.assetName}
                      </h3>
                      <p className="text-sm font-medium text-gray-400 italic line-clamp-1">{asset.model}</p>
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-gray-50 mt-auto">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Market Value</span>
                        <span className="text-xl font-black text-gray-900 tracking-tighter">₹{asset.assetValue.toLocaleString()}</span>
                      </div>
                      <div className="h-10 w-10 bg-gray-900 text-white rounded-full flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                        <ArrowRight size={20} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          <Pagination
            currentPage={page}
            totalCount={totalCount}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            label="Available Assets"
          />
        </div>
      </div>

      {/* Asset Details Modal */}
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
                  /* Service Request Flow inside Details */
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                    <button onClick={() => setIsServiceModalOpen(false)} className="text-xs font-black text-blue-600 mb-6 flex items-center gap-2">
                      <ChevronLeft size={16} /> BACK TO DETAILS
                    </button>
                    <h3 className="text-3xl font-black text-gray-900 mb-2">Raise Support Ticket</h3>
                    <p className="text-gray-500 font-medium italic mb-8">Reporting issue for {selectedAsset.assetName} ({selectedAsset.assetNo})</p>

                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Issue Nature</label>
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
                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Detailed Description</label>
                        <textarea
                          className="w-full bg-gray-50 border border-gray-100 rounded-[1.5rem] p-4 text-sm font-medium focus:bg-white focus:border-blue-500 transition-all outline-none min-h-[150px]"
                          placeholder="Describe what's wrong with the device..."
                          value={serviceDetails.description}
                          onChange={(e) => setServiceDetails({ ...serviceDetails, description: e.target.value })}
                        />
                      </div>

                      <button
                        onClick={handleServiceRequest}
                        disabled={!serviceDetails.description}
                        className="w-full bg-orange-600 text-white font-black py-5 rounded-2xl shadow-xl shadow-orange-100 flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                      >
                        SUBMIT SUPPORT TICKET
                        <Wrench size={20} />
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  /* Regular Detail View */
                  <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2"><CreditCard size={12} /> Asset Value</p>
                        <p className="text-2xl font-black text-gray-900 tracking-tighter">₹{selectedAsset.assetValue.toLocaleString()}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2"><ShieldCheck size={12} /> Status</p>
                        <p className={cn("text-lg font-black tracking-tight", selectedAsset.status === 'Available' ? "text-green-600" : "text-blue-600")}>
                          {selectedAsset.status}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center gap-3 text-gray-900">
                        <Info className="text-blue-500" size={20} />
                        <h4 className="font-black italic">Specifications & Description</h4>
                      </div>
                      <p className="text-gray-500 font-medium leading-relaxed italic pr-6">
                        {selectedAsset.description || `${selectedAsset.assetName} ${selectedAsset.model} is a high-performance enterprise asset regulated by strict quality standards. Ideal for advanced professional workflows.`}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-4">
                      <div className="bg-gray-50 px-5 py-3 rounded-2xl flex items-center gap-3 border border-gray-100">
                        <Calendar size={18} className="text-blue-500" />
                        <div>
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Mfg Date</p>
                          <p className="text-sm font-bold">{selectedAsset.manufacturingDate ? new Date(selectedAsset.manufacturingDate).toLocaleDateString() : 'N/A'}</p>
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

                    <div className="flex gap-4 pt-4">
                      {user?.role === 'Employee' && selectedAsset.status === 'Available' && (
                        <button
                          onClick={() => handleBorrowRequest(selectedAsset.id)}
                          className="flex-1 bg-blue-600 text-white py-5 rounded-[1.5rem] font-black tracking-widest shadow-xl shadow-blue-100 flex items-center justify-center gap-3 transition-all hover:bg-blue-700 active:scale-95"
                        >
                          RAISE USAGE REQUEST
                          <ArrowRight size={20} />
                        </button>
                      )}
                      {user?.role === 'Employee' && myAssetIds.includes(selectedAsset.id) && (
                        <button
                          onClick={() => setIsServiceModalOpen(true)}
                          className="flex-1 bg-white border-2 border-gray-100 text-gray-900 py-5 rounded-[1.5rem] font-black tracking-widest flex items-center justify-center gap-3 transition-all hover:bg-gray-50 hover:border-orange-200 active:scale-95"
                        >
                          REPORT ISSUE
                          <Wrench size={20} />
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Admin Add Asset Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[3rem] p-10 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4 text-blue-600">
                  <div className="h-14 w-14 bg-blue-50 rounded-2xl flex items-center justify-center shadow-inner">
                    <Box size={28} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black tracking-tight">System Registration</h2>
                    <p className="text-sm text-gray-500 font-medium italic">Onboarding new enterprise resource</p>
                  </div>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-900 transition-colors">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleCreateAsset} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* <div className="space-y-4 md:col-span-2">
                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 px-1">Global Image Access URL</label>
                    <input
                      type="url"
                      placeholder="https://cdn.enterprise.com/assets/..."
                      className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium"
                      value={newAsset.imageUrl}
                      onChange={(e) => setNewAsset({ ...newAsset, imageUrl: e.target.value })}
                    />
                  </div>
                </div> */}

                <div className="space-y-5">
                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 px-1">Asset Designation</label>
                    <input
                      required
                      type="text"
                      className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium"
                      value={newAsset.assetName}
                      onChange={(e) => setNewAsset({ ...newAsset, assetName: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 px-1">Resource Category</label>
                    <select
                      required
                      className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all font-black uppercase tracking-widest text-[10px]"
                      value={newAsset.categoryId}
                      onChange={(e) => setNewAsset({ ...newAsset, categoryId: Number(e.target.value) })}
                    >
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 px-1">Asset Value (₹)</label>
                    <input
                      required
                      type="number"
                      className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium"
                      value={newAsset.assetValue}
                      onChange={(e) => setNewAsset({ ...newAsset, assetValue: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 px-1">Control / Serial Number</label>
                    <input
                      required
                      type="text"
                      className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium"
                      value={newAsset.assetNo}
                      onChange={(e) => setNewAsset({ ...newAsset, assetNo: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 px-1">Model / Phase</label>
                    <input
                      required
                      type="text"
                      className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium"
                      value={newAsset.model}
                      onChange={(e) => setNewAsset({ ...newAsset, model: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 px-1">Provisioning Date</label>
                    <input
                      type="date"
                      className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium"
                      value={newAsset.manufacturingDate}
                      onChange={(e) => setNewAsset({ ...newAsset, manufacturingDate: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 px-1">Expiry Date (Warranty)</label>
                    <input
                      type="date"
                      className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium"
                      value={newAsset.expiryDate}
                      onChange={(e) => setNewAsset({ ...newAsset, expiryDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-4 md:col-span-2">
                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 px-1">Detailed Description</label>
                    <textarea
                      placeholder="Enter technical specifications, condition notes, or other details..."
                      className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium min-h-[100px]"
                      value={newAsset.description}
                      onChange={(e) => setNewAsset({ ...newAsset, description: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex gap-4 md:col-span-2 pt-6">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest text-gray-400 hover:bg-gray-100 transition-all"
                  >
                    DISCARD
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-2 py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-blue-600 text-white hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all flex items-center justify-center gap-3"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle size={20} />}
                    DEPLOY TO INVENTORY
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CheckCircle({ size }: { size: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
