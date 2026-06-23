import {
    CheckCircle2,
    ChevronRight,
    Clock,
    History,
    Loader2,
    Package,
    User,
    Wrench
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import Pagination from '../../components/common/Pagination';
import { cn } from '../../lib/utils';
import api from '../../services/api';

interface ServiceRequest {
    id: number;
    issueType: string;
    description: string;
    status: string;
    requestDate: string;
    adminNotes?: string;
    asset?: { assetName: string; assetNo: string; AssetName?: string; AssetNo?: string };
    Asset?: { assetName: string; assetNo: string; AssetName?: string; AssetNo?: string };
    employee?: { fullName: string; email: string; FullName?: string; Email?: string };
    Employee?: { fullName: string; email: string; FullName?: string; Email?: string };
}

export default function ManageServiceRequests() {
    const [requests, setRequests] = useState<ServiceRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalCount, setTotalCount] = useState(0);

    // Update State
    const [updatingId, setUpdatingId] = useState<number | null>(null);
    const [adminNotes, setAdminNotes] = useState('');
    const [targetStatus, setTargetStatus] = useState('');

    const fetchRequests = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/requests/all-service-requests', {
                params: {
                    status: statusFilter || undefined,
                    pageNumber: page,
                    pageSize: pageSize
                }
            });
            setRequests(response.data.requests || response.data.Requests || []);
            setTotalCount(response.data.totalCount || response.data.TotalCount || 0);
        } catch (err) {
            console.error('Error fetching service requests:', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, [page, pageSize, statusFilter]);

    const handleUpdate = async (id: number) => {
        try {
            // The backend expects a raw string in the body for [FromBody] string status
            await api.patch(`/requests/service/${id}/status`, targetStatus, {
                headers: { 'Content-Type': 'application/json' }
            });
            setUpdatingId(null);
            fetchRequests();
        } catch (err) {
            alert('Failed to update request');
        }
    };

    return (
        <div className="space-y-8">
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
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                {/* <div>
                    <h1 className="text-3xl font-black tracking-tight text-gray-900 flex items-center gap-3">
                        <Wrench className="text-orange-500" size={32} />
                        Service Management
                    </h1>
                    <p className="text-gray-500 font-medium">Review and resolve equipment maintenance tickets</p>
                </div> */}

                <div className="bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100 flex gap-1">
                    {['', 'UnderReview', 'InProgress', 'Completed'].map((s) => (
                        <button
                            key={s}
                            onClick={() => { setStatusFilter(s); setPage(1); }}
                            className={cn(
                                "px-4 py-2 rounded-xl text-xs font-black transition-all uppercase tracking-wider",
                                statusFilter === s ? "bg-orange-500 text-white shadow-lg shadow-orange-100" : "text-gray-400 hover:bg-gray-50"
                            )}
                        >
                            {s || 'All'}
                        </button>
                    ))}
                </div>
            </div>

            {isLoading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="animate-spin text-orange-600" size={40} />
                </div>
            ) : requests.length === 0 ? (
                <div className="bg-white p-20 rounded-[2.5rem] text-center border border-dashed border-gray-200">
                    <History size={48} className="mx-auto text-gray-200 mb-4" />
                    <p className="text-gray-500 font-bold">No tickets found for this criteria.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    <AnimatePresence mode="popLayout">
                        {requests.map((req) => {
                            const asset = req.asset || req.Asset;
                            const employee = req.employee || req.Employee;
                            const name = asset?.assetName || asset?.AssetName || 'Unknown Asset';
                            const no = asset?.assetNo || asset?.AssetNo || 'N/A';
                            const empName = employee?.fullName || employee?.FullName || 'Unknown User';

                            return (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={req.id}
                                    className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm hover:border-orange-200 transition-all"
                                >
                                    <div className="flex flex-col xl:flex-row gap-8">
                                        {/* Item Details */}
                                        <div className="flex-1 space-y-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="px-3 py-1 bg-gray-50 rounded-full text-[10px] font-black text-gray-400 uppercase tracking-widest border border-gray-100">
                                                        Ticket #{req.id}
                                                    </div>
                                                    <span className={cn(
                                                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                                        req.issueType === 'Repair' ? "bg-red-50 text-red-600" : "bg-orange-50 text-orange-600"
                                                    )}>
                                                        {req.issueType}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
                                                    <Clock size={14} />
                                                    {new Date(req.requestDate).toLocaleDateString()}
                                                </div>
                                            </div>

                                            <div className="flex gap-4">
                                                <div className="h-14 w-14 bg-orange-50/50 rounded-2xl flex items-center justify-center text-orange-600">
                                                    <Package size={24} />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-tight">{no}</p>
                                                    <h4 className="font-bold text-gray-900">{name}</h4>
                                                    <div className="flex items-center gap-2 mt-1 text-sm text-gray-500 font-medium">
                                                        <User size={14} />
                                                        {empName}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100/50">
                                                <p className="text-sm text-gray-600 font-medium italic">"{req.description}"</p>
                                            </div>
                                        </div>

                                        {/* Actions & Status */}
                                        <div className="xl:w-72 flex flex-col justify-between items-end gap-6">
                                            <div className={cn(
                                                "px-5 py-2 rounded-2xl text-xs font-black flex items-center gap-2 shadow-sm border",
                                                req.status === 'Completed' ? "bg-green-50 text-green-700 border-green-100" :
                                                    req.status === 'InProgress' ? "bg-blue-50 text-blue-700 border-blue-100" : "bg-orange-50 text-orange-700 border-orange-100"
                                            )}>
                                                {req.status}
                                            </div>

                                            <div className="flex gap-2 w-full">
                                                <button
                                                    onClick={() => {
                                                        setUpdatingId(req.id);
                                                        setTargetStatus(req.status);
                                                    }}
                                                    className="bg-gray-900 text-white flex-1 py-3 rounded-2xl font-black text-xs hover:bg-black transition-all flex items-center justify-center gap-2 group shadow-lg shadow-gray-200"
                                                >
                                                    Update Progress
                                                    <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Update Panel */}
                                    <AnimatePresence>
                                        {updatingId === req.id && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="mt-8 pt-8 border-t border-gray-100 overflow-hidden"
                                            >
                                                <div className="bg-gray-50/50 p-8 rounded-[2rem] space-y-6 border border-gray-100">
                                                    <div className="space-y-3">
                                                        <h3 className="text-sm font-bold text-gray-900">Select Status</h3>
                                                        <p className="text-xs text-gray-500">Update the current lifecycle stage of this service ticket.</p>
                                                        <div className="flex flex-wrap gap-2 pt-2">
                                                            {['UnderReview', 'InProgress', 'Completed'].map(s => (
                                                                <button
                                                                    key={s}
                                                                    onClick={() => setTargetStatus(s)}
                                                                    className={cn(
                                                                        "flex-1 py-4 px-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border",
                                                                        targetStatus === s
                                                                            ? (s === 'Completed' ? "bg-green-600 text-white border-green-700 shadow-lg shadow-green-100" : "bg-blue-600 text-white border-blue-700 shadow-lg shadow-blue-100")
                                                                            : "bg-white text-gray-400 border-gray-100 hover:border-gray-300"
                                                                    )}
                                                                >
                                                                    {s}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    <div className="flex justify-end gap-3 pt-4">
                                                        <button
                                                            onClick={() => setUpdatingId(null)}
                                                            className="px-8 py-3 rounded-2xl font-black text-xs text-gray-400 hover:bg-gray-200 transition-all"
                                                        >
                                                            Cancel
                                                        </button>
                                                        <button
                                                            onClick={() => handleUpdate(req.id)}
                                                            className="px-8 py-3 rounded-2xl font-black text-xs bg-orange-500 text-white hover:bg-orange-600 shadow-xl shadow-orange-100 transition-all flex items-center gap-2"
                                                        >
                                                            Update Status
                                                            <CheckCircle2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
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
                label="Service Tickets"
            />
        </div>
    );
}
