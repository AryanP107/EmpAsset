import {
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  Hash,
  Loader2,
  Package,
  Wrench,
  XCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { cn } from '../lib/utils';
import api from '../services/api';

interface AssetDetails {
  id?: number;
  Id?: number;
  assetName?: string;
  AssetName?: string;
  assetNo?: string;
  AssetNo?: string;
  model?: string;
  Model?: string;
}

interface Request {
  id: number;
  status: string;
  requestDate: string;
  asset?: AssetDetails;
  Asset?: AssetDetails;
}

export default function MyRequests() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const response = await api.get('/requests/my-borrow-requests');
        // Handle both lowercase and PascalCase response structures
        setRequests(response.data);
      } catch (err) {
        console.error('Error fetching requests:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRequests();
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <Loader2 className="animate-spin text-blue-600" size={40} />
        <p className="text-gray-400 italic">Syncing your request history...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* <div>
        <h1 className="text-2xl font-bold tracking-tight text-blue-900 bg-red">Request History</h1>
        <p className="text-white font-bold mt-1">Detailed log of all your equipment borrowing activities</p>
      </div> */}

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

      <div className="grid gap-4">
        {requests.length === 0 ? (
          <div className="bg-white p-20 rounded-3xl text-center border border-dashed border-gray-200">
            <Package size={48} className="mx-auto text-gray-200 mb-4" />
            <p className="text-gray-500 font-medium">You haven't made any requests yet.</p>
          </div>
        ) : (
          requests.map((req, idx) => {
            // Robust extraction for deep asset data
            const asset = req.asset || req.Asset;
            const assetName = asset?.assetName || asset?.AssetName || 'Unknown Asset';
            const assetNo = asset?.assetNo || asset?.AssetNo || 'N/A';
            const assetId = asset?.id || asset?.Id || 'N/A';
            const model = asset?.model || asset?.Model || 'Standard';

            return (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                key={req.id}
                className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="flex items-start gap-5">
                  <div className="h-14 w-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shrink-0">
                    <Package size={28} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{assetName}</h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <Hash size={14} className="text-blue-500" />
                        <span className="font-semibold uppercase">ID: {assetId}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <Package size={14} className="text-gray-400" />
                        <span>No: {assetNo}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <Cpu size={14} className="text-gray-400" />
                        <span>Model: {model}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-8 pt-4 md:pt-0 border-t md:border-t-0 border-gray-50">
                  <div className="text-right">
                    <p className="text-xs text-gray-400 flex items-center gap-1.5 mb-1 justify-end">
                      <Calendar size={12} />
                      Requested On
                    </p>
                    <p className="text-sm font-medium text-gray-700">
                      {new Date(req.requestDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                  </div>

                  <div className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-bold shadow-sm",
                    req.status === 'Approved' ? "bg-green-100 text-green-700" :
                      req.status === 'Rejected' ? "bg-red-100 text-red-700" : "bg-orange-100 text-orange-700"
                  )}>
                    {req.status === 'Approved' ? <CheckCircle2 size={18} /> :
                      req.status === 'Rejected' ? <XCircle size={18} /> : <Clock size={18} />}
                    {req.status}
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}