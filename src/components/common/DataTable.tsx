import React, { useState } from 'react';
import { Search, ChevronLeft, ChevronRight, ArrowUpDown } from 'lucide-react';

export interface Column<T> {
  header: string;
  accessor: keyof T | ((row: T) => React.ReactNode);
  sortable?: boolean;
  sortKey?: keyof T;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchPlaceholder?: string;
  filterKeys?: (keyof T)[];
  statusFilterKey?: keyof T;
  statusOptions?: string[];
  actions?: (row: T) => React.ReactNode;
  keyExtractor: (row: T) => string;
  isLoading?: boolean;
}

export function DataTable<T>({
  data,
  columns,
  searchPlaceholder = 'Search records...',
  filterKeys,
  statusFilterKey,
  statusOptions,
  actions,
  keyExtractor,
  isLoading = false,
}: DataTableProps<T>) {
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [sortField, setSortField] = useState<keyof T | null>(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Filtering
  const filteredData = (data || []).filter((row) => {
    // Search check
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchesSearch = filterKeys
        ? filterKeys.some((k) => String(row[k] || '').toLowerCase().includes(q))
        : Object.values(row as any).some((val) => String(val || '').toLowerCase().includes(q));
      if (!matchesSearch) return false;
    }

    // Status filter check
    if (statusFilterKey && selectedStatus !== 'ALL') {
      if (String(row[statusFilterKey]) !== selectedStatus) return false;
    }

    return true;
  });

  // Sorting
  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortField) return 0;
    const valA = a[sortField];
    const valB = b[sortField];
    if (valA === valB) return 0;
    if (valA == null) return 1;
    if (valB == null) return -1;

    const res = valA > valB ? 1 : -1;
    return sortAsc ? res : -res;
  });

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const pageData = sortedData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (col: Column<T>) => {
    if (!col.sortable) return;
    const key = col.sortKey || (typeof col.accessor === 'string' ? (col.accessor as keyof T) : null);
    if (!key) return;

    if (sortField === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(key);
      setSortAsc(true);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Controls Bar */}
      <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 bg-gray-50/50">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder={searchPlaceholder}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#173B7A]"
          />
        </div>

        {statusOptions && (
          <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto">
            <button
              onClick={() => {
                setSelectedStatus('ALL');
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 text-xs rounded-md font-medium transition ${
                selectedStatus === 'ALL'
                  ? 'bg-[#173B7A] text-white shadow-xs'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
              }`}
            >
              All
            </button>
            {statusOptions.map((st) => (
              <button
                key={st}
                onClick={() => {
                  setSelectedStatus(st);
                  setCurrentPage(1);
                }}
                className={`px-2.5 py-1 text-xs rounded-md font-medium capitalize transition whitespace-nowrap ${
                  selectedStatus === st
                    ? 'bg-[#173B7A] text-white shadow-xs'
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {st.toLowerCase().replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#F7F9FC] text-gray-700 font-semibold border-b border-gray-200">
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  onClick={() => handleSort(col)}
                  className={`px-4 py-3 whitespace-nowrap ${col.sortable ? 'cursor-pointer hover:bg-gray-200/50' : ''}`}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{col.header}</span>
                    {col.sortable && <ArrowUpDown className="w-3 h-3 text-gray-400" />}
                  </div>
                </th>
              ))}
              {actions && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, rIdx) => (
                <tr key={`skel-row-${rIdx}`} className="px-4 py-3.5">
                  {columns.map((_, cIdx) => (
                    <td key={`skel-cell-${cIdx}`} className="px-4 py-3 align-middle">
                      <div
                        className="animate-pulse bg-gray-200 rounded-md"
                        style={{
                          height: '16px',
                          width: cIdx === 0 ? '80%' : cIdx === columns.length - 1 ? '40%' : '60%',
                        }}
                      />
                    </td>
                  ))}
                  {actions && (
                    <td className="px-4 py-3 text-right align-middle">
                      <div className="animate-pulse bg-gray-200 rounded-md h-4 w-12 ml-auto" />
                    </td>
                  )}
                </tr>
              ))
            ) : pageData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} className="px-4 py-8 text-center text-gray-400">
                  No records match your criteria.
                </td>
              </tr>
            ) : (
              pageData.map((row, rIdx) => (
                <tr key={keyExtractor(row)} className={`${rIdx % 2 === 0 ? 'bg-white' : 'bg-[#F7F9FC]/60'} hover:bg-[#173B7A]/5 hover:shadow-xs transition-all cursor-pointer`}>
                  {columns.map((col, idx) => (
                    <td key={idx} className="px-4 py-3 align-middle">
                      {typeof col.accessor === 'function'
                        ? col.accessor(row)
                        : (row[col.accessor] as any)}
                    </td>
                  ))}
                  {actions && <td className="px-4 py-3 text-right align-middle">{actions(row)}</td>}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 bg-gray-50/50">
        <span>
          Showing {sortedData.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{' '}
          {Math.min(currentPage * pageSize, sortedData.length)} of {sortedData.length} records
        </span>

        <div className="flex items-center gap-1">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            className="p-1.5 rounded-md border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-2 font-medium text-gray-700">
            {currentPage} / {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className="p-1.5 rounded-md border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
