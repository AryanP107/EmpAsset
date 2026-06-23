import React from 'react';
import { ChevronLeft, ChevronRight, Hash } from 'lucide-react';
import { cn } from '../../lib/utils';

interface PaginationProps {
    currentPage: number;
    totalCount: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange?: (size: number) => void;
    label?: string;
}

export default function Pagination({
    currentPage,
    totalCount,
    pageSize,
    onPageChange,
    onPageSizeChange,
    label = 'Entries'
}: PaginationProps) {
    const totalPages = Math.ceil(totalCount / pageSize);
    if (totalCount === 0) return null;

    const start = (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalCount);

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6 border-t border-gray-100 mt-6">
            <div className="flex items-center gap-4 text-sm text-gray-500 font-medium">
                <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                    <Hash size={14} className="text-gray-400" />
                    <span>Showing <span className="text-gray-900 font-bold">{start}</span> to <span className="text-gray-900 font-bold">{end}</span> of <span className="text-gray-900 font-bold">{totalCount}</span> {label}</span>
                </div>

                {onPageSizeChange && (
                    <div className="flex items-center gap-2">
                        <span className='font-black text-gray-200'>Show</span>
                        <select
                            value={pageSize}
                            onChange={(e) => onPageSizeChange(Number(e.target.value))}
                            className="bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs font-bold focus:ring-2 focus:ring-blue-100 outline-none cursor-pointer"
                        >
                            {[5, 10, 20, 50].map(s => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            <div className="flex items-center gap-2">
                <button
                    disabled={currentPage === 1}
                    onClick={() => onPageChange(currentPage - 1)}
                    className="p-2 rounded-xl bg-white border border-gray-200 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 hover:border-blue-200 transition-all group"
                >
                    <ChevronLeft size={20} className="group-hover:-translate-x-0.5 transition-transform" />
                </button>

                <div className="flex gap-1">
                    {/* Simple relative pagination logic */}
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum = currentPage;
                        if (currentPage <= 3) pageNum = i + 1;
                        else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                        else pageNum = currentPage - 2 + i;

                        if (pageNum <= 0 || pageNum > totalPages) return null;

                        return (
                            <button
                                key={pageNum}
                                onClick={() => onPageChange(pageNum)}
                                className={cn(
                                    "h-10 w-10 rounded-xl font-bold text-sm transition-all shadow-sm",
                                    currentPage === pageNum
                                        ? "bg-blue-600 text-white shadow-blue-100"
                                        : "bg-white border border-gray-200 text-gray-500 hover:bg-gray-100"
                                )}
                            >
                                {pageNum}
                            </button>
                        );
                    })}
                </div>

                <button
                    disabled={currentPage === totalPages}
                    onClick={() => onPageChange(currentPage + 1)}
                    className="p-2 rounded-xl bg-white border border-gray-200 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 hover:border-blue-200 transition-all group"
                >
                    <ChevronRight size={20} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
            </div>
        </div>
    );
}
