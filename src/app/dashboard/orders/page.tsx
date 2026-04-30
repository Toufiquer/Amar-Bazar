'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  Plus,
  Search,
  Download,
  Trash2,
  Edit,
  X,
  ChevronLeft,
  ChevronRight,
  Eye,
  TrendingUp,
  Calendar,
  DollarSign,
  Loader2,
  Ghost,
  CheckSquare,
  Square,
  Settings2,
  Save,
  Package,
} from 'lucide-react';

import {
  useGetOrdersQuery,
  useAddOrderMutation,
  useUpdateOrderMutation,
  useDeleteOrderMutation,
  useBulkDeleteOrdersMutation,
} from '@/redux/features/orders/ordersSlice';

interface IOrderItem {
  _id?: string;
  productId?: string;
  name: string;
  price: number;
  quantity: number;
  variant: {
    name: string;
    option: string;
  };
}

interface IOrder {
  _id?: string;
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  items: IOrderItem[];
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
  paymentMethod: 'cod' | 'online';
  paymentStatus: 'pending' | 'paid' | 'failed';
  deliveryStatus: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress: {
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  notes: string;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
}

const INITIAL_FORM_STATE: IOrder = {
  orderNumber: '',
  customer: { name: '', email: '', phone: '' },
  items: [],
  totalAmount: 0,
  discountAmount: 0,
  finalAmount: 0,
  paymentMethod: 'cod',
  paymentStatus: 'pending',
  deliveryStatus: 'pending',
  shippingAddress: { address: '', city: '', postalCode: '', country: '' },
  notes: '',
};

export default function OrdersPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<IOrder | null>(null);
  const [formData, setFormData] = useState<IOrder>(INITIAL_FORM_STATE);
  const [activeFilter, setActiveFilter] = useState<'total' | 'month' | 'week'>('total');
  const [visibleColumns, setVisibleColumns] = useState({
    orderNumber: true,
    customer: true,
    amount: true,
    payment: true,
    status: true,
    date: true,
  });
  const [isColumnDropdownOpen, setIsColumnDropdownOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.length >= 3 || searchTerm.length === 0) {
        setDebouncedQ(searchTerm);
        setPage(1);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: response, isLoading, isFetching } = useGetOrdersQuery({ page, limit, q: debouncedQ });
  const [addOrder, { isLoading: isAdding }] = useAddOrderMutation();
  const [updateOrder, { isLoading: isUpdating }] = useUpdateOrderMutation();
  const [deleteOrder] = useDeleteOrderMutation();
  const [bulkDeleteOrders, { isLoading: isBulkDeleting }] = useBulkDeleteOrdersMutation();
  const orders: IOrder[] = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (response as any)?.data?.orders || (response as any)?.orders || [];
  }, [response]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const totalOrders: number = (response as any)?.data?.total || (response as any)?.total || 0;
  const totalPages = Math.ceil(totalOrders / limit) || 1;

  const stats = useMemo(() => {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    let totalRevenue = 0;
    let monthRevenue = 0;
    let weekRevenue = 0;
    let monthCount = 0;
    let weekCount = 0;

    orders.forEach(order => {
      const amt = order.finalAmount || order.totalAmount || 0;
      totalRevenue += amt;
      const d = new Date(order.createdAt || '');
      if (d >= oneMonthAgo) {
        monthRevenue += amt;
        monthCount++;
      }
      if (d >= oneWeekAgo) {
        weekRevenue += amt;
        weekCount++;
      }
    });

    return { totalRevenue, monthRevenue, weekRevenue, monthCount, weekCount, totalCount: orders.length };
  }, [orders]);

  const handleOpenModal = (order?: IOrder) => {
    if (order) {
      setEditingOrder(order);
      setFormData(order);
    } else {
      setEditingOrder(null);
      setFormData({ ...INITIAL_FORM_STATE, orderNumber: `ORD-${Date.now()}` });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingOrder(null);
    setFormData(INITIAL_FORM_STATE);
  };

  const handleSave = async () => {
    try {
      if (editingOrder?._id) {
        await updateOrder({ id: editingOrder._id, ...formData }).unwrap();
        toast.success('Order updated successfully');
      } else {
        await addOrder(formData).unwrap();
        toast.success('Order created successfully');
      }
      handleCloseModal();
    } catch {
      toast.error('Operation failed. Please check inputs.');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this order?')) {
      try {
        await deleteOrder({ id }).unwrap();
        toast.success('Deleted successfully');
        setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
      } catch {
        toast.error('Deletion failed');
      }
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`Delete ${selectedIds.length} orders?`)) {
      try {
        await bulkDeleteOrders({ ids: selectedIds }).unwrap();
        toast.success('Bulk deletion successful');
        setSelectedIds([]);
      } catch {
        toast.error('Bulk deletion failed');
      }
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === orders.length && orders.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(orders.map(o => o._id as string));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]));
  };

  const handleExportCSV = () => {
    if (orders.length === 0) return;
    const headers = ['Order Number', 'Customer Name', 'Email', 'Amount', 'Status', 'Date'];
    const rows = orders.map(o => [
      o.orderNumber,
      o.customer?.name || '',
      o.customer?.email || '',
      o.finalAmount || o.totalAmount,
      o.paymentStatus,
      new Date(o.createdAt || '').toLocaleDateString(),
    ]);
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `orders_export_${Date.now()}.csv`;
    link.click();
  };

  const updateNestedField = (section: string, field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...(prev[section as keyof IOrder] as Record<string, unknown>),
        [field]: value,
      },
    }));
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { name: '', price: 0, quantity: 1, variant: { name: '', option: '' } }],
    }));
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    setFormData(prev => {
      const newItems = [...prev.items];
      newItems[index] = { ...newItems[index], [field]: value };
      return { ...prev, items: newItems };
    });
  };

  const updateItemVariant = (index: number, field: string, value: string) => {
    setFormData(prev => {
      const newItems = [...prev.items];
      newItems[index] = {
        ...newItems[index],
        variant: { ...newItems[index].variant, [field]: value },
      };
      return { ...prev, items: newItems };
    });
  };

  const removeItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white p-4 md:p-8 font-sans selection:bg-indigo-500/30">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1">
            <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter bg-gradient-to-r from-white via-white to-white/40 bg-clip-text text-transparent">
              Order Nexus
            </h1>
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-white/40">Command Center & Logistics</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-sm font-black uppercase tracking-widest text-[11px] transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)]"
          >
            <Plus className="w-4 h-4" /> Initialize Order
          </motion.button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            whileHover={{ y: -5 }}
            onClick={() => setActiveFilter('total')}
            className={`p-6 rounded-sm border cursor-pointer transition-all duration-500 flex flex-col gap-4 relative overflow-hidden group ${
              activeFilter === 'total'
                ? 'bg-indigo-500/10 border-indigo-500/50 shadow-[0_0_30px_rgba(99,102,241,0.15)]'
                : 'bg-white/[0.02] border-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex justify-between items-center z-10">
              <span className="text-[10px] font-black uppercase tracking-widest text-white/50 group-hover:text-white/80 transition-colors">Lifetime Value</span>
              <Package className={`w-4 h-4 ${activeFilter === 'total' ? 'text-indigo-400' : 'text-white/20'}`} />
            </div>
            <div className="z-10">
              <h3 className="text-3xl font-black">${stats.totalRevenue.toLocaleString()}</h3>
              <p className="text-xs text-white/40 mt-1">{stats.totalCount} Orders Processed</p>
            </div>
            <div className="absolute -right-6 -bottom-6 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity">
              <Package className="w-32 h-32" />
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -5 }}
            onClick={() => setActiveFilter('month')}
            className={`p-6 rounded-sm border cursor-pointer transition-all duration-500 flex flex-col gap-4 relative overflow-hidden group ${
              activeFilter === 'month'
                ? 'bg-emerald-500/10 border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.15)]'
                : 'bg-white/[0.02] border-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex justify-between items-center z-10">
              <span className="text-[10px] font-black uppercase tracking-widest text-white/50 group-hover:text-white/80 transition-colors">Last 30 Days</span>
              <Calendar className={`w-4 h-4 ${activeFilter === 'month' ? 'text-emerald-400' : 'text-white/20'}`} />
            </div>
            <div className="z-10">
              <h3 className="text-3xl font-black">${stats.monthRevenue.toLocaleString()}</h3>
              <p className="text-xs text-white/40 mt-1">{stats.monthCount} Active Orders</p>
            </div>
            <div className="absolute -right-6 -bottom-6 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity">
              <Calendar className="w-32 h-32" />
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -5 }}
            onClick={() => setActiveFilter('week')}
            className={`p-6 rounded-sm border cursor-pointer transition-all duration-500 flex flex-col gap-4 relative overflow-hidden group ${
              activeFilter === 'week'
                ? 'bg-orange-500/10 border-orange-500/50 shadow-[0_0_30px_rgba(249,115,22,0.15)]'
                : 'bg-white/[0.02] border-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex justify-between items-center z-10">
              <span className="text-[10px] font-black uppercase tracking-widest text-white/50 group-hover:text-white/80 transition-colors">Last 7 Days</span>
              <TrendingUp className={`w-4 h-4 ${activeFilter === 'week' ? 'text-orange-400' : 'text-white/20'}`} />
            </div>
            <div className="z-10">
              <h3 className="text-3xl font-black">${stats.weekRevenue.toLocaleString()}</h3>
              <p className="text-xs text-white/40 mt-1">{stats.weekCount} Recent Orders</p>
            </div>
            <div className="absolute -right-6 -bottom-6 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity">
              <TrendingUp className="w-32 h-32" />
            </div>
          </motion.div>
        </div>

        <div className="bg-white/[0.02] border border-white/10 rounded-sm flex flex-col w-full shadow-2xl backdrop-blur-sm">
          <div className="p-4 border-b border-white/10 flex flex-col lg:flex-row items-center justify-between gap-4 bg-white/[0.01]">
            <div className="relative w-full lg:w-96">
              <Search
                className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${isFetching ? 'text-indigo-400 animate-pulse' : 'text-white/30'}`}
              />
              <input
                type="text"
                placeholder="SEARCH REGISTRY..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-sm py-3 pl-12 pr-4 text-[11px] font-black uppercase tracking-[0.2em] text-white focus:outline-none focus:border-indigo-500/50 transition-all placeholder:text-white/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              <AnimatePresence>
                {selectedIds.length > 0 && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={handleBulkDelete}
                    disabled={isBulkDeleting}
                    className="flex items-center gap-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/20 px-4 py-2.5 rounded-sm text-[10px] font-black uppercase tracking-widest transition-all"
                  >
                    {isBulkDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                    Purge ({selectedIds.length})
                  </motion.button>
                )}
              </AnimatePresence>

              <div className="relative">
                <button
                  onClick={() => setIsColumnDropdownOpen(!isColumnDropdownOpen)}
                  className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2.5 rounded-sm text-[10px] font-black uppercase tracking-widest transition-all text-white/70"
                >
                  <Settings2 className="w-3.5 h-3.5" /> View
                </button>
                <AnimatePresence>
                  {isColumnDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 top-full mt-2 w-48 bg-gray-900 border border-white/10 rounded-sm shadow-2xl z-20 p-2 flex flex-col gap-1"
                    >
                      {Object.keys(visibleColumns).map(col => (
                        <label key={col} className="flex items-center gap-3 p-2 hover:bg-white/5 rounded-sm cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={visibleColumns[col as keyof typeof visibleColumns]}
                            onChange={() => setVisibleColumns(prev => ({ ...prev, [col]: !prev[col as keyof typeof prev] }))}
                            className="hidden"
                          />
                          {visibleColumns[col as keyof typeof visibleColumns] ? (
                            <CheckSquare className="w-4 h-4 text-indigo-400" />
                          ) : (
                            <Square className="w-4 h-4 text-white/20 group-hover:text-white/40" />
                          )}
                          <span className="text-[10px] font-bold uppercase tracking-widest text-white/70">{col}</span>
                        </label>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                onClick={handleExportCSV}
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2.5 rounded-sm text-[10px] font-black uppercase tracking-widest transition-all text-white/70"
              >
                <Download className="w-3.5 h-3.5" /> Export
              </button>
            </div>
          </div>

          <div className="w-full overflow-x-auto min-h-[400px]">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-[400px] gap-6">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/30">Compiling Data...</span>
              </div>
            ) : orders.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[400px] gap-6 opacity-40">
                <Ghost className="w-16 h-16 animate-bounce" />
                <div className="text-center">
                  <p className="text-xs font-black uppercase tracking-[0.3em]">No Data Found in Database</p>
                  <p className="text-[9px] font-bold uppercase mt-2 tracking-widest">Adjust filters or initialize a new node</p>
                </div>
              </div>
            ) : (
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-black/40 text-[10px] font-black uppercase tracking-[0.2em] text-white/40 border-b border-white/10">
                  <tr>
                    <th className="p-4 w-12">
                      <button onClick={toggleSelectAll} className="focus:outline-none">
                        {selectedIds.length === orders.length ? <CheckSquare className="w-4 h-4 text-indigo-500" /> : <Square className="w-4 h-4" />}
                      </button>
                    </th>
                    {visibleColumns.orderNumber && <th className="p-4">Reference</th>}
                    {visibleColumns.customer && <th className="p-4">Identity</th>}
                    {visibleColumns.amount && <th className="p-4">Value</th>}
                    {visibleColumns.status && <th className="p-4">State</th>}
                    {visibleColumns.date && <th className="p-4">Timestamp</th>}
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {orders.map(order => {
                    const isSelected = selectedIds.includes(order._id as string);
                    return (
                      <motion.tr
                        key={order._id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className={`group transition-colors duration-300 hover:bg-white/[0.02] ${isSelected ? 'bg-indigo-500/5' : ''}`}
                      >
                        <td className="p-4">
                          <button onClick={() => toggleSelect(order._id as string)} className="focus:outline-none">
                            {isSelected ? (
                              <CheckSquare className="w-4 h-4 text-indigo-500" />
                            ) : (
                              <Square className="w-4 h-4 text-white/20 group-hover:text-white/40" />
                            )}
                          </button>
                        </td>
                        {visibleColumns.orderNumber && (
                          <td className="p-4">
                            <span className="font-mono text-indigo-300 text-xs">{order.orderNumber}</span>
                          </td>
                        )}
                        {visibleColumns.customer && (
                          <td className="p-4">
                            <div className="flex flex-col">
                              <span className="font-bold text-white/90">{order.customer?.name || 'Unknown'}</span>
                              <span className="text-[10px] text-white/40">{order.customer?.email}</span>
                            </div>
                          </td>
                        )}
                        {visibleColumns.amount && (
                          <td className="p-4">
                            <span className="font-bold text-emerald-400">${order.finalAmount || order.totalAmount || 0}</span>
                          </td>
                        )}
                        {visibleColumns.status && (
                          <td className="p-4 space-x-2">
                            <span
                              className={`px-2 py-1 rounded-sm text-[9px] font-black uppercase tracking-widest ${
                                order.paymentStatus === 'paid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-orange-500/10 text-orange-400'
                              }`}
                            >
                              {order.paymentStatus}
                            </span>
                            <span
                              className={`px-2 py-1 rounded-sm text-[9px] font-black uppercase tracking-widest ${
                                order.deliveryStatus === 'delivered' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-gray-500/10 text-gray-400'
                              }`}
                            >
                              {order.deliveryStatus}
                            </span>
                          </td>
                        )}
                        {visibleColumns.date && <td className="p-4 text-white/50 text-xs font-mono">{new Date(order.createdAt || '').toLocaleDateString()}</td>}
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleOpenModal(order)}
                              className="p-2 rounded-sm bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(order._id as string)}
                              className="p-2 rounded-sm bg-rose-500/5 hover:bg-rose-500/20 text-rose-500/60 hover:text-rose-400 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          <div className="p-4 border-t border-white/10 bg-black/40 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Rows per page:</span>
              <select
                value={limit}
                onChange={e => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="bg-white/5 border border-white/10 text-[10px] font-bold text-white rounded-sm px-2 py-1 outline-none"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-sm bg-white/5 border border-white/10 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-white/70"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="px-4 py-1.5 rounded-sm bg-white/5 border border-white/10 text-[10px] font-black text-white/70 tracking-widest">
                {page} / {totalPages}
              </div>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 rounded-sm bg-white/5 border border-white/10 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-white/70"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-gray-950 border border-white/10 rounded-sm shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
            >
              <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/[0.02]">
                <div className="space-y-1">
                  <h2 className="text-xl font-black uppercase tracking-widest text-white">{editingOrder ? 'Modify Order Entity' : 'Initialize Order Node'}</h2>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">Data Entry Interface</p>
                </div>
                <button onClick={handleCloseModal} className="p-2 rounded-sm bg-white/5 hover:bg-white/10 hover:text-rose-400 transition-colors text-white/60">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="col-span-1 lg:col-span-8 space-y-8">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                        <Package className="w-4 h-4 text-indigo-400" />
                        <h3 className="text-xs font-black uppercase tracking-widest text-indigo-400">Core Metadata</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">Reference Number</label>
                          <input
                            type="text"
                            value={formData.orderNumber}
                            onChange={e => setFormData({ ...formData, orderNumber: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500/50 font-mono"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">System Notes</label>
                          <input
                            type="text"
                            value={formData.notes}
                            onChange={e => setFormData({ ...formData, notes: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500/50"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-white/5 pb-2">
                        <div className="flex items-center gap-2">
                          <CheckSquare className="w-4 h-4 text-emerald-400" />
                          <h3 className="text-xs font-black uppercase tracking-widest text-emerald-400">Line Items</h3>
                        </div>
                        <button
                          onClick={addItem}
                          className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-sm hover:bg-emerald-500/20 transition-colors"
                        >
                          + Append Item
                        </button>
                      </div>
                      <div className="space-y-4">
                        <AnimatePresence>
                          {formData.items.map((item, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 20 }}
                              className="bg-white/[0.02] border border-white/5 rounded-sm p-4 space-y-4 relative group"
                            >
                              <button
                                onClick={() => removeItem(idx)}
                                className="absolute top-2 right-2 p-1.5 bg-rose-500/10 text-rose-500 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                                <div className="sm:col-span-6 space-y-1">
                                  <label className="text-[9px] font-bold uppercase tracking-widest text-white/40">Product Name</label>
                                  <input
                                    type="text"
                                    value={item.name}
                                    onChange={e => updateItem(idx, 'name', e.target.value)}
                                    className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                                  />
                                </div>
                                <div className="sm:col-span-3 space-y-1">
                                  <label className="text-[9px] font-bold uppercase tracking-widest text-white/40">Price</label>
                                  <div className="relative">
                                    <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-white/30" />
                                    <input
                                      type="number"
                                      value={item.price}
                                      onChange={e => updateItem(idx, 'price', Number(e.target.value))}
                                      className="w-full bg-black/40 border border-white/10 rounded-sm pl-7 pr-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/50 font-mono"
                                    />
                                  </div>
                                </div>
                                <div className="sm:col-span-3 space-y-1">
                                  <label className="text-[9px] font-bold uppercase tracking-widest text-white/40">Qty</label>
                                  <input
                                    type="number"
                                    value={item.quantity}
                                    onChange={e => updateItem(idx, 'quantity', Number(e.target.value))}
                                    className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/50 font-mono"
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/5">
                                <div className="space-y-1">
                                  <label className="text-[9px] font-bold uppercase tracking-widest text-white/40">Variant Name</label>
                                  <input
                                    type="text"
                                    value={item.variant?.name || ''}
                                    onChange={e => updateItemVariant(idx, 'name', e.target.value)}
                                    placeholder="e.g. Size"
                                    className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[9px] font-bold uppercase tracking-widest text-white/40">Variant Option</label>
                                  <input
                                    type="text"
                                    value={item.variant?.option || ''}
                                    onChange={e => updateItemVariant(idx, 'option', e.target.value)}
                                    placeholder="e.g. XL"
                                    className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                                  />
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                        {formData.items.length === 0 && (
                          <div className="text-center py-8 border border-dashed border-white/10 rounded-sm opacity-50">
                            <p className="text-[10px] font-black uppercase tracking-widest text-white">No Items Attached</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                        <DollarSign className="w-4 h-4 text-orange-400" />
                        <h3 className="text-xs font-black uppercase tracking-widest text-orange-400">Financials & Status</h3>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">Total Amount</label>
                          <input
                            type="number"
                            value={formData.totalAmount}
                            onChange={e => setFormData({ ...formData, totalAmount: Number(e.target.value) })}
                            className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500/50 font-mono"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">Discount</label>
                          <input
                            type="number"
                            value={formData.discountAmount}
                            onChange={e => setFormData({ ...formData, discountAmount: Number(e.target.value) })}
                            className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500/50 font-mono"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">Final Amount</label>
                          <input
                            type="number"
                            value={formData.finalAmount}
                            onChange={e => setFormData({ ...formData, finalAmount: Number(e.target.value) })}
                            className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500/50 font-mono"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">Pay Method</label>
                          <select
                            value={formData.paymentMethod}
                            onChange={e => setFormData({ ...formData, paymentMethod: e.target.value as 'cod' | 'online' })}
                            className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500/50"
                          >
                            <option value="cod">COD</option>
                            <option value="online">Online</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">Pay Status</label>
                          <select
                            value={formData.paymentStatus}
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            onChange={e => setFormData({ ...formData, paymentStatus: e.target.value as any })}
                            className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500/50"
                          >
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="failed">Failed</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">Delivery Status</label>
                          <select
                            value={formData.deliveryStatus}
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            onChange={e => setFormData({ ...formData, deliveryStatus: e.target.value as any })}
                            className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500/50"
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-span-1 lg:col-span-4 space-y-8">
                    <div className="space-y-4 bg-white/[0.01] border border-white/5 rounded-sm p-4">
                      <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                        <Eye className="w-4 h-4 text-cyan-400" />
                        <h3 className="text-xs font-black uppercase tracking-widest text-cyan-400">Customer Identity</h3>
                      </div>
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold uppercase tracking-widest text-white/40">Full Name</label>
                          <input
                            type="text"
                            value={formData.customer.name}
                            onChange={e => updateNestedField('customer', 'name', e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500/50"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold uppercase tracking-widest text-white/40">Email Protocol</label>
                          <input
                            type="email"
                            value={formData.customer.email}
                            onChange={e => updateNestedField('customer', 'email', e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500/50"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold uppercase tracking-widest text-white/40">Comm Link (Phone)</label>
                          <input
                            type="text"
                            value={formData.customer.phone}
                            onChange={e => updateNestedField('customer', 'phone', e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500/50"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 bg-white/[0.01] border border-white/5 rounded-sm p-4">
                      <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                        <Settings2 className="w-4 h-4 text-purple-400" />
                        <h3 className="text-xs font-black uppercase tracking-widest text-purple-400">Routing Address</h3>
                      </div>
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold uppercase tracking-widest text-white/40">Street Vector</label>
                          <input
                            type="text"
                            value={formData.shippingAddress.address}
                            onChange={e => updateNestedField('shippingAddress', 'address', e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500/50"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold uppercase tracking-widest text-white/40">City</label>
                            <input
                              type="text"
                              value={formData.shippingAddress.city}
                              onChange={e => updateNestedField('shippingAddress', 'city', e.target.value)}
                              className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500/50"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold uppercase tracking-widest text-white/40">Postal Node</label>
                            <input
                              type="text"
                              value={formData.shippingAddress.postalCode}
                              onChange={e => updateNestedField('shippingAddress', 'postalCode', e.target.value)}
                              className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500/50"
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold uppercase tracking-widest text-white/40">Territory (Country)</label>
                          <input
                            type="text"
                            value={formData.shippingAddress.country}
                            onChange={e => updateNestedField('shippingAddress', 'country', e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500/50"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-white/10 bg-white/[0.02] flex items-center justify-end gap-4">
                <button
                  onClick={handleCloseModal}
                  className="px-6 py-3 rounded-sm text-[11px] font-black uppercase tracking-widest text-white/60 hover:text-white hover:bg-white/5 transition-all"
                >
                  Abort
                </button>
                <button
                  onClick={handleSave}
                  disabled={isAdding || isUpdating}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-sm text-[11px] font-black uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isAdding || isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Commit Entity
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
