import {
    AlertCircle,
    ClipboardCheck,
    Clock,
    Loader2,
    Package,
    Plus,
    Sparkles,
    User
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import Pagination from '../../components/common/Pagination';
import { cn } from '../../lib/utils';
import api from '../../services/api';

interface Audit {
    id: number;
    auditRequestDate: string;
    auditDate?: string;
    status: string;
    notes?: string;
    asset?: { assetName: string; assetNo: string; AssetName?: string; AssetNo?: string };
    Asset?: { assetName: string; assetNo: string; AssetName?: string; AssetNo?: string };
    employee?: { fullName: string; email: string; FullName?: string; Email?: string };
    Employee?: { fullName: string; email: string; FullName?: string; Email?: string };
}

export default function AuditManagement() {
    const [audits, setAudits] = useState<Audit[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalCount, setTotalCount] = useState(0);
    const [statusFilter, setStatusFilter] = useState('');

    // Verification state
    const [verifyingId, setVerifyingId] = useState<number | null>(null);
    const [verifyNotes, setVerifyNotes] = useState('');
    const [verifyStatus, setVerifyStatus] = useState('Verified');

    const fetchAudits = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/audit', {
                params: {
                    pageNumber: page,
                    pageSize: pageSize,
                    status: statusFilter || undefined
                }
            });
            // Handle potential casing differences from backend
            setAudits(response.data.audits || response.data.Audits || []);
            setTotalCount(response.data.totalCount || response.data.TotalCount || 0);
        } catch (err) {
            console.error('Error fetching audits:', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAudits();
    }, [page, pageSize, statusFilter]);

    // Initiation state
    const [isInitiating, setIsInitiating] = useState(false);
    const [availableAssets, setAvailableAssets] = useState<any[]>([]);
    const [initiateAssetId, setInitiateAssetId] = useState('');
    const [initiateEmployeeId, setInitiateEmployeeId] = useState('');
    const [selectedAssetOwner, setSelectedAssetOwner] = useState<any>(null);

    const fetchAllocatedAssets = async () => {
        try {
            // Fetching approved requests is more reliable to get the current mapping of Asset <-> Employee
            const response = await api.get('/requests/all-borrow-requests', {
                params: { status: 'Approved', pageSize: 100 }
            });
            const requests = response.data.requests || response.data.Requests || [];
            setAvailableAssets(requests);
        } catch (err) {
            console.error('Error fetching allocated assets:', err);
        }
    };

    useEffect(() => {
        if (isInitiating) {
            fetchAllocatedAssets();
        }
    }, [isInitiating]);

    const handleAssetChange = (assetId: string) => {
        setInitiateAssetId(assetId);
        if (!assetId) {
            setSelectedAssetOwner(null);
            setInitiateEmployeeId('');
            return;
        }
        const request = availableAssets.find(r => {
            const asset = r.asset || r.Asset;
            return asset?.id === parseInt(assetId);
        });
        if (request) {
            const employee = request.employee || request.Employee;
            setSelectedAssetOwner(employee);
            setInitiateEmployeeId(employee?.id?.toString() || '');
        } else {
            setSelectedAssetOwner(null);
            setInitiateEmployeeId('');
        }
    };

    const handleInitiate = async () => {
        if (!initiateAssetId || !initiateEmployeeId) {
            alert('Please select both an asset and an employee');
            return;
        }
        try {
            await api.post('/audit/initiate', {
                assetId: parseInt(initiateAssetId),
                employeeId: parseInt(initiateEmployeeId)
            });
            setIsInitiating(false);
            setInitiateAssetId('');
            setInitiateEmployeeId('');
            setSelectedAssetOwner(null);
            fetchAudits();
        } catch (err) {
            alert('Failed to initiate audit');
        }
    };

    const handleVerify = async (id: number) => {
        try {
            await api.patch(`/audit/${id}/verify`, {
                status: verifyStatus,
                notes: verifyNotes
            });
            setVerifyingId(null);
            setVerifyNotes('');
            fetchAudits();
        } catch (err) {
            alert('Failed to verify audit');
        }
    };

    const totalPages = Math.ceil(totalCount / pageSize);

    return (
        <div className="space-y-6">
            {/* <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">System Audits</h1>
                    <p className="text-gray-500">Track and verify physical asset integrity</p>
                </div>
                <button
                    onClick={() => setIsInitiating(true)}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition-all shadow-md shadow-blue-100 font-bold"
                >
                    <Plus size={20} />
                    <span>Initiate Audit</span>
                </button>
            </div> */}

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
                        <span className="text-[10px] font-black uppercase tracking-widest">System Audits</span>
                    </div>
                    <h1 className="text-4xl font-black text-white leading-tight">Track and Verify <br /> Physical Asset  <span className="text-blue-500">Integrity</span></h1>
                    {/* <p className="text-gray-400 text-sm font-medium italic">Discover top-tier assets tailored for your productivity needs.</p> */}
                </div>

                {(
                    <button
                        onClick={() => setIsInitiating(true)}
                        className="absolute bottom-10 right-10 flex items-center gap-2 bg-blue-600 text-white px-6 py-4 rounded-2xl hover:bg-blue-700 transition-all shadow-2xl shadow-blue-500/20 font-black text-sm active:scale-95 group"
                    >
                        <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                        <span>Initiate Audit</span>
                    </button>
                )}
            </div>

            {/* Initiation Modal */}
            <AnimatePresence>
                {isInitiating && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6"
                        >
                            <div className="flex items-center gap-3 text-blue-600">
                                <div className="h-12 w-12 bg-blue-50 rounded-2xl flex items-center justify-center shadow-inner">
                                    <ClipboardCheck size={24} />
                                </div>
                                <h2 className="text-xl font-bold">New Asset Audit</h2>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm font-bold text-gray-700 block mb-1.5">Select Asset</label>
                                    <select
                                        className="w-full p-4 rounded-xl border border-gray-200 focus:border-blue-500 outline-none transition-all bg-gray-50"
                                        value={initiateAssetId}
                                        onChange={(e) => handleAssetChange(e.target.value)}
                                    >
                                        <option value="">-- Select an Allocated Asset --</option>
                                        {availableAssets.map((req) => {
                                            const asset = req.asset || req.Asset;
                                            return (
                                                <option key={asset.id} value={asset.id}>
                                                    {asset.assetNo} - {asset.assetName}
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm font-bold text-gray-700 block mb-1.5">Employee (Custodian)</label>
                                    <select
                                        className="w-full p-4 rounded-xl border border-gray-200 focus:border-blue-500 outline-none transition-all bg-gray-50"
                                        value={initiateEmployeeId}
                                        onChange={(e) => setInitiateEmployeeId(e.target.value)}
                                        disabled={!initiateAssetId}
                                    >
                                        <option value="">-- Selection Restricted to Custodian --</option>
                                        {selectedAssetOwner && (
                                            <option value={selectedAssetOwner.id}>
                                                {selectedAssetOwner.fullName || selectedAssetOwner.FullName} ({selectedAssetOwner.email || selectedAssetOwner.Email})
                                            </option>
                                        )}
                                    </select>
                                </div>
                                <p className="text-xs text-gray-400 italic">Initiating an audit will notify the custodian to present the asset for verification.</p>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setIsInitiating(false)}
                                    className="flex-1 py-3 rounded-2xl font-bold text-gray-500 hover:bg-gray-100 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleInitiate}
                                    className="flex-1 py-3 rounded-2xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all"
                                >
                                    Confirm Initiation
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Filters */}
            <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 inline-flex gap-1">
                {['', 'Pending', 'Verified', 'Rejected'].map((s) => (
                    <button
                        key={s}
                        onClick={() => { setStatusFilter(s); setPage(1); }}
                        className={cn(
                            "px-5 py-2 rounded-xl text-sm font-bold transition-all",
                            statusFilter === s ? "bg-blue-600 text-white shadow-lg shadow-blue-100" : "text-gray-500 hover:bg-gray-50"
                        )}
                    >
                        {s || 'All Audits'}
                    </button>
                ))}
            </div>

            {isLoading ? (
                <div className="flex justify-center py-20"><Loader2 className="animate-spin text-blue-600" size={32} /></div>
            ) : audits.length === 0 ? (
                <div className="bg-white p-20 rounded-3xl text-center border border-dashed border-gray-200">
                    <ClipboardCheck size={48} className="mx-auto text-gray-200 mb-4" />
                    <p className="text-gray-500 font-medium">No audit records found.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    <AnimatePresence mode="popLayout">
                        {audits.map((audit) => {
                            const asset = audit.asset || audit.Asset;
                            const employee = audit.employee || audit.Employee;
                            const assetName = asset?.assetName || asset?.AssetName || 'Unknown Asset';
                            const assetNo = asset?.assetNo || asset?.AssetNo || 'N/A';
                            const employeeName = employee?.fullName || employee?.FullName || 'Unknown User';

                            return (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    key={audit.id}
                                    className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:border-blue-100 transition-all"
                                >
                                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                        <div className="flex flex-col md:flex-row gap-6 flex-1">
                                            <div className="flex items-center gap-4 min-w-[200px]">
                                                <div className="h-12 w-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shadow-inner">
                                                    <Package size={24} />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-blue-600 uppercase mb-0.5">{assetNo}</p>
                                                    <p className="font-bold text-gray-900">{assetName}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 min-w-[200px]">
                                                <div className="h-10 w-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                                                    <User size={18} />
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-400">Custodian</p>
                                                    <p className="font-medium text-gray-900 text-sm">{employeeName}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                                                    <Clock size={18} />
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-400">Request Date</p>
                                                    <p className="font-medium text-gray-900 text-sm">{new Date(audit.auditRequestDate).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <span className={cn(
                                                "px-4 py-1.5 rounded-full text-xs font-bold shadow-sm",
                                                audit.status === 'Pending' ? "bg-orange-100 text-orange-700" :
                                                    audit.status === 'Verified' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                                            )}>
                                                {audit.status}
                                            </span>

                                            {audit.status === 'Pending' && (
                                                <button
                                                    onClick={() => setVerifyingId(audit.id)}
                                                    className="bg-blue-600 text-white px-4 py-1.5 rounded-xl text-xs font-bold hover:bg-blue-700 transition-all"
                                                >
                                                    Verify Now
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Verification Form */}
                                    <AnimatePresence>
                                        {verifyingId === audit.id && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="mt-6 pt-6 border-t border-gray-50 overflow-hidden"
                                            >
                                                <div className="bg-gray-50 p-6 rounded-2xl space-y-4">
                                                    <div className="flex items-center gap-6">
                                                        <label className="text-sm font-bold text-gray-700">Audit Status:</label>
                                                        <div className="flex gap-2">
                                                            {['Verified', 'Rejected'].map(s => (
                                                                <button
                                                                    key={s}
                                                                    onClick={() => setVerifyStatus(s)}
                                                                    className={cn(
                                                                        "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                                                                        verifyStatus === s
                                                                            ? (s === 'Verified' ? "bg-green-600 text-white" : "bg-red-600 text-white")
                                                                            : "bg-white text-gray-500 border border-gray-100"
                                                                    )}
                                                                >
                                                                    {s}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="text-sm font-bold text-gray-700 block mb-2">Audit Notes:</label>
                                                        <textarea
                                                            placeholder="Describe the condition of the asset..."
                                                            className="w-full p-4 rounded-xl border border-gray-200 bg-white focus:border-blue-500 outline-none min-h-[100px] text-sm"
                                                            value={verifyNotes}
                                                            onChange={(e) => setVerifyNotes(e.target.value)}
                                                        />
                                                    </div>
                                                    <div className="flex gap-3 justify-end pt-2">
                                                        <button
                                                            onClick={() => setVerifyingId(null)}
                                                            className="px-6 py-2 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-200 transition-colors"
                                                        >
                                                            Cancel
                                                        </button>
                                                        <button
                                                            onClick={() => handleVerify(audit.id)}
                                                            className="px-6 py-2 rounded-xl text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all"
                                                        >
                                                            Submit Verification
                                                        </button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {audit.notes && (
                                        <div className="mt-4 p-4 bg-gray-50 rounded-2xl italic text-sm text-gray-500 flex gap-2">
                                            <AlertCircle size={16} className="shrink-0 mt-0.5" />
                                            <span>{audit.notes}</span>
                                        </div>
                                    )}
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            )}

            {/* Pagination */}
            <Pagination
                currentPage={page}
                totalCount={totalCount}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
                label="Audit Records"
            />
        </div>
    );
}
