import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import {
  CheckCircle,
  XCircle,
  Clock,
  User,
  Package,
  Loader2,
  Filter,
  Hash,
  Wrench
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import Pagination from '../../components/common/Pagination';

interface BorrowRequest {
  id: number;
  requestDate: string;
  status: string;
  asset?: { assetName: string; assetNo: string; AssetName?: string; AssetNo?: string };
  Asset?: { assetName: string; assetNo: string; AssetName?: string; AssetNo?: string };
  employee?: { fullName: string; email: string; FullName?: string; Email?: string };
  Employee?: { fullName: string; email: string; FullName?: string; Email?: string };
}

export default function ManageRequests() {
  const [requests, setRequests] = useState<BorrowRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  const fetchRequests = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/requests/all-borrow-requests', {
        params: {
          status: statusFilter,
          pageNumber: page,
          pageSize: pageSize
        }
      });
      setRequests(response.data.requests || response.data.Requests || []);
      setTotalCount(response.data.totalCount || response.data.TotalCount || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [statusFilter, page, pageSize]);

  const handleUpdateStatus = async (requestId: number, newStatus: string) => {
    try {
      await api.patch(`/requests/borrow/${requestId}/status`, JSON.stringify(newStatus), {
        headers: { 'Content-Type': 'application/json' }
      });
      fetchRequests();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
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
            <span className="text-[10px] font-black uppercase tracking-widest text-orange-400">Request History</span>
          </div>
          <h1 className="text-4xl font-black text-white leading-tight">Borrowing <br /> <span className="text-orange-500">Requests Center</span></h1>
          <p className="text-gray-400 text-sm font-medium italic">Monitor the maintenance status and health of your workspace equipment.</p>
        </div>
      </div>
      <div className="flex items-center justify-between">
        {/* <div>
          <h1 className="text-2xl font-bold tracking-tight">Request Management</h1>
          <p className="text-gray-200">Review and moderate borrowing activities</p>
        </div> */}
        <div className="flex bg-white rounded-xl border border-gray-100 p-1">
          {['Pending', 'Approved', 'Rejected'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-bold transition-all",
                statusFilter === s ? "bg-blue-600 text-white shadow-md shadow-blue-100" : "text-gray-500 hover:text-gray-900"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-blue-600" size={32} /></div>
      ) : requests.length === 0 ? (
        <div className="bg-white p-20 rounded-3xl text-center border border-dashed border-gray-200">
          <Clock size={48} className="mx-auto text-gray-200 mb-4" />
          <p className="text-gray-500">No {statusFilter.toLowerCase()} requests found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence mode="popLayout">
            {requests.map((req) => {
              const asset = req.asset || req.Asset;
              const employee = req.employee || req.Employee;

              const assetName = asset?.assetName || asset?.AssetName || 'Unknown Asset';
              const assetNo = asset?.assetNo || asset?.AssetNo || 'N/A';
              const fullName = employee?.fullName || employee?.FullName || 'Unknown User';
              const email = employee?.email || employee?.Email || '';

              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  key={req.id}
                  className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between group hover:border-blue-100 transition-all"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full border-2 border-blue-50 flex items-center justify-center text-blue-600 bg-blue-50 shrink-0">
                          <User size={20} />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900">{fullName}</h3>
                          <p className="text-xs text-gray-500">{email}</p>
                        </div>
                      </div>
                      <span className="text-[10px] bg-gray-50 text-gray-400 px-2 py-1 rounded font-bold uppercase">
                        {new Date(req.requestDate).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-2xl flex items-center gap-4 border border-gray-100">
                      <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-inner">
                        <Package size={24} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-blue-600 uppercase mb-0.5">{assetNo}</p>
                        <p className="font-medium text-gray-900">{assetName}</p>
                      </div>
                    </div>
                  </div>

                  {req.status === 'Pending' && (
                    <div className="flex gap-3 mt-6 pt-4 border-t border-gray-50">
                      <button
                        onClick={() => handleUpdateStatus(req.id, 'Approved')}
                        className="flex-1 bg-green-50 text-green-700 py-2.5 rounded-xl text-sm font-bold hover:bg-green-600 hover:text-white transition-all flex items-center justify-center gap-2"
                      >
                        <CheckCircle size={18} />
                        Approve
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(req.id, 'Rejected')}
                        className="flex-1 bg-red-50 text-red-700 py-2.5 rounded-xl text-sm font-bold hover:bg-red-600 hover:text-white transition-all flex items-center justify-center gap-2"
                      >
                        <XCircle size={18} />
                        Reject
                      </button>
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
        label="Borrow Requests"
      />
    </div>
  );
}
