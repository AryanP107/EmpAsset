import {
    Clock,
    History,
    Loader2,
    MessageSquare,
    Package,
    Sparkles,
    Wrench
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import Pagination from '../components/common/Pagination';
import { cn } from '../lib/utils';
import api from '../services/api';

interface ServiceRequest {
    id: number;
    issueType: string;
    description: string;
    status: string;
    requestDate: string;
    adminNotes?: string;
    asset?: { assetName: string; assetNo: string; AssetName?: string; AssetNo?: string };
    Asset?: { assetName: string; assetNo: string; AssetName?: string; AssetNo?: string };
}

export default function MyServiceRequests() {
    const [requests, setRequests] = useState<ServiceRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalCount, setTotalCount] = useState(0);

    const fetchRequests = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/requests/my-service-requests', {
                params: {
                    pageNumber: page,
                    pageSize: pageSize
                }
            });

            const data = response.data;
            if (Array.isArray(data)) {
                // Handle plain array response
                setRequests(data);
                setTotalCount(data.length);
            } else {
                // Handle paginated response if backend is updated later
                setRequests(data.requests || data.Requests || []);
                setTotalCount(data.totalCount || data.TotalCount || 0);
            }
        } catch (err) {
            console.error('Error fetching service requests:', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, [page, pageSize]);

    return (
        <div className="space-y-12 pb-12">
            {/* Hero Header */}
            <div className="relative h-64 rounded-[3rem] bg-gray-900 overflow-hidden flex items-center px-12 group">
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&q=80"
                        alt="Service Center Banner"
                        className="w-full h-full object-cover opacity-20 group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>
                </div>

                <div className="relative z-10 space-y-4 max-w-xl">
                    <div className="flex items-center gap-2 text-orange-400 bg-orange-400/10 w-fit px-4 py-1 rounded-full border border-orange-400/20">
                        <Wrench size={14} />
                        <span className="text-[10px] font-black uppercase tracking-widest text-orange-400">Maintenance Portal</span>
                    </div>
                    <h1 className="text-4xl font-black text-white leading-tight">Equipment <br /> <span className="text-orange-500">Service Center</span></h1>
                    <p className="text-gray-400 text-sm font-medium italic">Monitor the maintenance status and health of your workspace equipment.</p>
                </div>
            </div>

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                        <div className="h-8 w-1.5 bg-orange-500 rounded-full"></div>
                        Maintenance Tickets
                    </h2>
                    <span className="bg-gray-100 px-4 py-1.5 rounded-full text-[10px] font-black text-gray-400 uppercase tracking-widest">
                        {totalCount} TOTAL TICKETS
                    </span>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <Loader2 className="animate-spin text-orange-600" size={48} />
                        <p className="text-xs font-black tracking-widest text-gray-400 uppercase">Synchronizing with maintenance database...</p>
                    </div>
                ) : requests.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-white p-24 rounded-[3.5rem] text-center border border-dashed border-gray-100 shadow-sm"
                    >
                        <div className="h-24 w-24 bg-orange-50 rounded-[2rem] flex items-center justify-center text-orange-200 mx-auto mb-6 shadow-inner">
                            <History size={48} />
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 mb-2">No Service History</h3>
                        <p className="text-gray-400 font-medium italic max-w-xs mx-auto">Your equipment is performing perfectly! No maintenance history found for your profile.</p>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 gap-6">
                        <AnimatePresence mode="popLayout">
                            {requests.map((req, idx) => {
                                const asset = req.asset || req.Asset;
                                const name = asset?.assetName || asset?.AssetName || 'Unknown Asset';
                                const no = asset?.assetNo || asset?.AssetNo || 'N/A';

                                return (
                                    <motion.div
                                        layout
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        key={req.id}
                                        className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-sm hover:shadow-2xl transition-all group flex flex-col md:flex-row gap-8 items-start relative overflow-hidden"
                                    >
                                        <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                                            <Sparkles size={120} className="text-orange-500 rotate-12" />
                                        </div>

                                        <div className="h-24 w-24 bg-gray-50 rounded-[1.5rem] flex items-center justify-center text-gray-300 border border-gray-100 shrink-0 shadow-inner group-hover:scale-105 transition-transform duration-500">
                                            <Package size={40} />
                                        </div>

                                        <div className="flex-1 space-y-6 relative z-10 w-full">
                                            {/* Header Info */}
                                            <div className="flex flex-wrap items-center justify-between gap-4">
                                                <div className="space-y-1">
                                                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{no}</p>
                                                    <h4 className="text-2xl font-black text-gray-900 tracking-tighter">{name}</h4>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <span className={cn(
                                                        "px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm border",
                                                        req.status === 'Completed' ? "bg-green-50 text-green-700 border-green-100" :
                                                            req.status === 'InProgress' ? "bg-blue-50 text-blue-700 border-blue-100" : "bg-orange-50 text-orange-700 border-orange-100"
                                                    )}>
                                                        {req.status}
                                                    </span>
                                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                                        <Clock size={12} />
                                                        {new Date(req.requestDate).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                <div className="flex items-center gap-3">
                                                    <span className={cn(
                                                        "px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border",
                                                        req.issueType === 'Repair' ? "bg-red-50 text-red-600 border-red-100" : "bg-orange-50 text-orange-600 border-orange-100"
                                                    )}>
                                                        {req.issueType}
                                                    </span>
                                                    <div className="h-px bg-gray-50 flex-1 hidden md:block"></div>
                                                </div>
                                                <p className="text-gray-500 font-medium italic leading-relaxed pr-6 line-clamp-2 md:line-clamp-none">
                                                    {req.description}
                                                </p>
                                            </div>

                                            {/* Admin Feedback */}
                                            {req.adminNotes && (
                                                <div className="bg-blue-50/50 p-6 rounded-[2rem] border border-blue-100/30 flex gap-4 transform translate-y-2 group-hover:translate-y-0 transition-transform">
                                                    <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center text-blue-500 shadow-sm border border-blue-50 shrink-0">
                                                        <MessageSquare size={18} />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Response from IT Operations</p>
                                                        <p className="text-sm text-blue-900 font-bold leading-relaxed">{req.adminNotes}</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                )}

                <Pagination
                    currentPage={page}
                    totalCount={totalCount}
                    pageSize={pageSize}
                    onPageChange={setPage}
                    onPageSizeChange={setPageSize}
                    label="Service History"
                />
            </div>
        </div>
    );
}
