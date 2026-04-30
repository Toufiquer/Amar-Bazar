'use client';

import Image from 'next/image';
import {
  X,
  Plus,
  XIcon,
  Filter,
  Search,
  EyeIcon,
  PlusIcon,
  TrashIcon,
  Settings2,
  PencilIcon,
  RefreshCcw,
  DownloadIcon,
  MoreHorizontalIcon,
  Calendar as CalendarIcon,
  UploadCloud,
  Loader2,
  ImageIcon,
  Ghost,
  CheckCircle2,
  Zap,
  ChevronLeft,
  ChevronRight,
  ImagesIcon,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { DateRange } from 'react-day-picker';
import { IoReloadCircleOutline } from 'react-icons/io5';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import imageCompression from 'browser-image-compression';

import { FetchBaseQueryError } from '@reduxjs/toolkit/query';

import { cn } from '@/lib/utils';
import { useSession } from '@/lib/auth-client';

import {
  useAddProductMutation,
  useBulkDeleteProductsMutation,
  useBulkUpdateProductsMutation,
  useDeleteProductMutation,
  useGetProductByIdQuery,
  useGetProductsQuery,
  useUpdateProductMutation,
} from '@/redux/features/products/productsSlice';

import { useGetMediasQuery, useAddMediaMutation } from '@/redux/features/media/mediaSlice';

import {
  DropdownMenu,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

import InputFieldForEmail from '@/components/dashboard-ui/InputFieldForEmail';
import InputFieldForString from '@/components/dashboard-ui/InputFieldForString';
import NumberInputFieldFloat from '@/components/dashboard-ui/NumberInputFieldFloat';
import NumberInputFieldInteger from '@/components/dashboard-ui/NumberInputFieldInteger';
import TextareaFieldForDescription from '@/components/dashboard-ui/TextareaFieldForDescription';
import { SelectField } from '@/components/dashboard-ui/SelectField';
import LoadingComponent from '@/components/common/Loading';
import ErrorMessageComponent from '@/components/common/Error';

import { IProduct, defaultProduct, pageLimitArr, productsSelectorArr, useProductsStore } from './store';

interface MediaItem {
  _id: string;
  name: string;
  url: string;
  status: string;
  contentType: string;
  createdAt: string;
  updatedAt: string;
}

interface MediaResponse {
  data: MediaItem[];
  total: number;
  page: number;
  limit: number;
}

interface InternalImageDialogProps {
  onImageToggle: (item: { url: string; name: string }) => void;
  selectedImages: { url: string; name: string }[];
}

const InternalImageVault = ({ onImageToggle, selectedImages }: InternalImageDialogProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const ITEMS_PER_PAGE = 9;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const {
    data: response,
    isLoading: isFetching,
    isFetching: isRefetching,
  } = useGetMediasQuery({
    page: currentPage,
    limit: ITEMS_PER_PAGE,
    q: debouncedSearch,
    contentType: 'image',
    status: 'active',
  }) as {
    data: MediaResponse | undefined;
    isLoading: boolean;
    isFetching: boolean;
  };

  const [addMedia, { isLoading: isAdding }] = useAddMediaMutation();
  const [isUploadingLocal, setIsUploadingLocal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const availableImages = useMemo(() => response?.data || [], [response]);

  const totalPages = useMemo(() => {
    if (!response?.total || !response?.limit) return 1;
    return Math.ceil(response.total / response.limit);
  }, [response]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingLocal(true);
    try {
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
      };
      const compressedFile = await imageCompression(file, options);
      const formData = new FormData();
      formData.append('image', compressedFile);

      const res = await fetch(`https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        await addMedia({
          url: data.data.url,
          name: file.name,
          contentType: 'image',
          uploaderPlace: 'imageBB',
          status: 'active',
        }).unwrap();
        toast.success('Image successfully uploaded');
        onImageToggle({ url: data.data.url, name: file.name });
      }
    } catch {
      toast.error('Image upload failed');
    } finally {
      setIsUploadingLocal(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col h-[90vh] md:h-[80vh] backdrop-blur-[150px] rounded-sm overflow-hidden bg-white/5 shadow-2xl border border-white/20">
      <DialogHeader className="p-6 border-b border-white/5 bg-white/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 -mt-1">
          <div className="relative flex-1 max-w-md">
            <Search
              className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${
                isRefetching ? 'text-indigo-400 animate-pulse' : 'text-white/40'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="SEARCH ASSET VAULT..."
              className="w-full bg-white/10 border border-white/20 rounded-sm py-3 pl-12 pr-4 text-[11px] font-black uppercase tracking-[0.2em] text-white focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all placeholder:text-white/40"
            />
          </div>
          <div className="hidden">
            <DialogTitle> </DialogTitle>
            <DialogDescription> </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <div className="flex-1 relative overflow-hidden">
        <ScrollArea className="h-full w-full p-8">
          {isFetching ? (
            <div className="flex flex-col items-center justify-center py-40 gap-6">
              <div className="relative">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  className="w-20 h-20 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full"
                />
                <Zap className="absolute inset-0 m-auto w-8 h-8 text-indigo-500 animate-pulse" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.5em] text-indigo-500/60">Loading...</span>
            </div>
          ) : availableImages.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {availableImages.map((item, idx) => {
                  const isSelected = selectedImages.some(img => img.url === item.url);
                  return (
                    <motion.div
                      key={item.url}
                      layout
                      initial={{ opacity: 0, scale: 0.9, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{
                        delay: idx * 0.03,
                        type: 'spring',
                        stiffness: 260,
                        damping: 20,
                      }}
                      className="flex flex-col gap-3 group"
                    >
                      <div
                        onClick={() => onImageToggle({ url: item.url, name: item.name })}
                        className={`relative aspect-square rounded-sm overflow-hidden cursor-pointer transition-all duration-500 
                          ${isSelected ? 'scale-[0.98] shadow-[0_0_40px_rgba(99,102,241,0.3)]' : 'hover:scale-[1.02] shadow-2xl'}
                        `}
                      >
                        <Image
                          src={item.url}
                          fill
                          alt={item.name || 'Gallery Image'}
                          className={`object-cover transition-transform duration-1000 ease-out border border-white/40 rounded-sm 
                            ${isSelected ? 'scale-110' : 'group-hover:scale-110'}
                            `}
                          unoptimized
                        />

                        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                        <AnimatePresence>
                          {isSelected && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="absolute inset-0 bg-indigo-600/40 backdrop-blur-[2px] flex items-center justify-center overflow-hidden border border-white/60 rounded-sm"
                            >
                              <motion.div
                                initial={{ scale: 0, rotate: -180, opacity: 0 }}
                                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                                exit={{ scale: 0, rotate: 180, opacity: 0 }}
                                transition={{ type: 'spring', damping: 12 }}
                                className="bg-white text-indigo-600 rounded-sm p-4 shadow-2xl"
                              >
                                <CheckCircle2 className="w-8 h-8" />
                              </motion.div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div className="absolute inset-0 pointer-events-none border-[1px] border-white/10 rounded-sm" />
                      </div>

                      <div className="-mt-1 flex items-center justify-start gap-2 px-1">
                        <ImageIcon className={`w-3.5 h-3.5 ${isSelected ? 'text-indigo-400' : 'text-white/40'}`} />
                        <h3
                          className={`text-sm font-medium transition-colors duration-300 truncate w-full
                            ${isSelected ? 'text-indigo-400' : 'text-white/50 group-hover:text-white'}
                          `}
                        >
                          {item.name || 'Untitled Asset'}
                        </h3>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-40 opacity-40 space-y-6">
              <Ghost className="w-24 h-24 animate-bounce text-white/50" />
              <div className="text-center">
                <h3 className="text-2xl font-black uppercase text-white/80">Ops! Nothing was found!</h3>
                <p className="text-[10px] font-bold uppercase mt-3 text-white/60">Please Upload a New Image</p>
              </div>
            </div>
          )}
        </ScrollArea>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 border-t border-white/5 bg-white/10">
        <div className="flex items-center gap-3">
          <Button
            variant="outlineGlassy"
            size="sm"
            className="min-w-1 border-white/20 text-white"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1 || isFetching}
          >
            <ChevronLeft className="w-5 h-5 text-white" />
          </Button>

          <div className="flex items-center gap-3 px-5 h-8 rounded-sm bg-white/10 border border-white/20">
            <span className="text-[11px] text-white">{currentPage}</span>
            <span className="text-[10px] text-white/40">/</span>
            <span className="text-[11px] text-white/80">{totalPages}</span>
          </div>

          <Button
            variant="outlineGlassy"
            size="sm"
            className="min-w-1 border-white/20 text-white"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages || isFetching}
          >
            <ChevronRight className="w-5 h-5 text-white" />
          </Button>

          <div className="hidden sm:block ml-4">
            <p className="text-sm text-white/80">Total : {response?.total || 0}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
          <input type="file" ref={fileInputRef} accept="image/*" className="hidden" onChange={handleImageUpload} />
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploadingLocal || isAdding}
            variant="outlineGlassy"
            size="sm"
            className="border-white/20 text-white"
          >
            {isUploadingLocal || isAdding ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4 mr-2" />}
            {isAdding || isUploadingLocal ? 'Uploading...' : 'Upload'}
          </Button>
        </div>
      </div>
    </div>
  );
};

function ImageUploadManager({
  value,
  onChange,
  label = 'Images',
}: {
  value: { url: string; name: string }[];
  onChange: (val: { url: string; name: string }[]) => void;
  label?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleImage = (item: { url: string; name: string }) => {
    const exists = value.some(v => v.url === item.url);
    if (exists) {
      onChange(value.filter(v => v.url !== item.url));
    } else {
      onChange([...value, item]);
    }
  };

  return (
    <div className="space-y-4 w-full h-full">
      <div className="flex items-center justify-between px-1 flex-col md:flex-row">
        <div className="flex flex-col gap-1">
          <div className="flex items-start justify-start gap-2">
            <ImagesIcon className="w-3.5 h-3.5 text-white" />
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/90">{label}</label>
          </div>
          <p className="text-[8px] font-bold tracking-widest text-white/60">{value.length} Assets Linked</p>
        </div>

        <div className="flex items-center gap-2 mt-2 md:mt-0">
          <AnimatePresence>
            {value.length > 0 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                <Button variant="outlineFire" size="sm" onClick={() => onChange([])}>
                  <X className="w-3.5 h-3.5 mr-1" /> Remove all
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button variant="outlineGlassy" size="sm" className="min-w-1 border-white/30 text-white hover:bg-white/20">
                <Plus className="w-3.5 h-3.5 mr-1" /> SELECT
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-transparent p-0 shadow-none overflow-hidden max-w-5xl w-[95vw] text-white mt-4 border-white/50 border rounded-sm">
              <InternalImageVault selectedImages={value} onImageToggle={toggleImage} />
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <ScrollArea className="w-full h-[300px]">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 p-8 rounded-sm bg-white/5 border border-white/20 backdrop-blur-3xl min-h-[20vh] transition-all">
          <AnimatePresence mode="popLayout">
            {value.length > 0 ? (
              value.map((item, idx) => (
                <motion.div
                  key={item.url}
                  layout
                  initial={{ opacity: 0, scale: 0.8, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="flex flex-col gap-3 group"
                >
                  <div className="relative aspect-square rounded-sm bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-xl shadow-2xl overflow-hidden group-hover:border-indigo-500/50 transition-all duration-500">
                    <Image src={item.url} fill alt={item.name} className="object-cover transition-transform duration-700 group-hover:scale-110" unoptimized />
                    <div className="absolute inset-0 bg-black/60 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <Button
                        type="button"
                        onClick={() => onChange(value.filter(u => u.url !== item.url))}
                        className="p-3 cursor-pointer rounded-sm bg-rose-500/20 border border-rose-500/50 text-rose-400 hover:bg-rose-500 hover:text-white transition-all duration-300 transform scale-90 group-hover:scale-100 min-w-1"
                      >
                        <X className="w-5 h-5" />
                      </Button>
                    </div>
                    <Zap className="absolute -top-1 -right-1 w-4 h-4 text-indigo-400 animate-pulse pointer-events-none z-10" />
                  </div>
                  <div className="flex items-center gap-2 px-1 opacity-80 group-hover:opacity-100 transition-opacity overflow-hidden">
                    <ImageIcon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span className="text-[11px] font-medium text-white/90 truncate">{item.name || 'Untitled'}</span>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full flex flex-col items-center justify-center py-10 gap-6">
                <div className="flex gap-4">
                  {[1, 2, 3].map(i => (
                    <motion.div
                      key={i}
                      animate={{
                        y: [0, -10, 0],
                        boxShadow: ['0 0 0px rgba(99,102,241,0)', '0 0 40px rgba(99,102,241,0.4)', '0 0 0px rgba(99,102,241,0)'],
                      }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: i * 0.5,
                      }}
                      className="w-16 h-16 rounded-sm bg-white/10 border border-white/20 flex items-center justify-center shadow-lg"
                    >
                      <ImageIcon className="w-8 h-8 text-white/30" />
                    </motion.div>
                  ))}
                </div>
                <div className="text-center space-y-2">
                  <p className="text-[11px] font-black uppercase tracking-[0.2em] text-white/90 group-hover:text-white transition-colors">No Images Selected</p>
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">Click here to Select one</p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </ScrollArea>
    </div>
  );
}

type ApiErrorResponse = { data: { message: string } };

const isApiErrorResponse = (error: unknown): error is ApiErrorResponse => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'data' in error &&
    typeof (error as { data: unknown }).data === 'object' &&
    (error as { data: unknown }).data !== null &&
    'message' in (error as { data: Record<string, unknown> }).data
  );
};

const formatDuplicateKeyError = (msg?: string): string | undefined => {
  if (!msg) return undefined;
  const m = msg.match(/index:\s+(\S+?)_\d+\s+dup key/);
  if (m) return `Duplicate value for field: ${m[1]}`;
  const m2 = msg.match(/E11000[^:]*:\s*(.+)/);
  if (m2) return m2[1];
  return msg;
};

const handleSuccess = (message: string): void => {
  try {
    toast.success(message);
  } catch {
    console.log('[Success]', message);
  }
};

const handleError = (message: string): void => {
  try {
    toast.error(message);
  } catch {
    console.error('[Error]', message);
  }
};

interface StringArrayFieldProps {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
}

const StringArrayField: React.FC<StringArrayFieldProps> = ({ value, onChange, placeholder = 'Add item' }) => {
  const [input, setInput] = useState('');
  const normalizedValue = Array.isArray(value) ? value : typeof value === 'string' && value ? [value] : [];

  const addItem = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    onChange([...normalizedValue, trimmed]);
    setInput('');
  };

  const removeItem = (idx: number) => {
    const next = [...normalizedValue];
    next.splice(idx, 1);
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={placeholder}
          className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addItem();
            }
          }}
        />
        <Button type="button" size="sm" variant="outlineWater" onClick={addItem}>
          <Plus className="w-4 h-4" />
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {normalizedValue.map((item, idx) => (
          <Badge key={item + idx} variant="secondary" className="flex items-center gap-1 bg-white/10 border border-white/20 text-white">
            {item}
            <button type="button" onClick={() => removeItem(idx)} className="ml-1 rounded-full hover:bg-white/20" aria-label="Remove">
              <X className="w-3 h-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  );
};

interface DynamicDataSelectProps {
  label: string;
  newItemTags: string[];
  setNewItemTags: React.Dispatch<React.SetStateAction<string[]>>;
}

const DynamicDataSelect: React.FC<DynamicDataSelectProps> = ({ label, newItemTags, setNewItemTags }) => {
  const [input, setInput] = useState('');

  const addTag = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setNewItemTags(prev => [...prev, trimmed]);
    setInput('');
  };

  const removeTag = (idx: number) => {
    setNewItemTags(prev => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <Label className="text-white/90">{label}</Label>
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type and press Add"
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addTag();
            }
          }}
        />
        <Button type="button" size="sm" variant="outline" onClick={addTag}>
          <Plus className="w-4 h-4" />
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {newItemTags.map((tag, idx) => (
          <Badge key={tag + idx} variant="secondary" className="flex items-center gap-1">
            {tag}
            <button type="button" onClick={() => removeTag(idx)} className="ml-1 rounded-full" aria-label="Remove">
              <X className="w-3 h-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  );
};

interface PaginationProps {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, itemsPerPage, totalItems, onPageChange }) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  const pages: number[] = [];
  const maxPagesToShow = 5;
  let start = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
  const end = Math.min(totalPages, start + maxPagesToShow - 1);
  if (end - start + 1 < maxPagesToShow) {
    start = Math.max(1, end - maxPagesToShow + 1);
  }
  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <div className="flex items-center justify-between gap-2 mt-6 flex-wrap w-full">
      <div className="flex items-center justify-start gap-2">
        <Button size="sm" variant="outlineWater" disabled={!canPrev} onClick={() => canPrev && onPageChange(currentPage - 1)} className="min-w-1">
          Previous
        </Button>
        {pages.map(p => (
          <Button key={p} size="sm" variant={p === currentPage ? 'outlineGarden' : 'outlineWater'} onClick={() => onPageChange(p)} className="min-w-1">
            {p}
          </Button>
        ))}
        <Button size="sm" variant="outlineWater" disabled={!canNext} onClick={() => canNext && onPageChange(currentPage + 1)} className="min-w-1">
          Next
        </Button>
      </div>
      <span className="text-sm text-slate-300 ml-2">
        Page {currentPage} of {totalPages}
      </span>
    </div>
  );
};

interface ExportDialogProps<T extends { key: string; label: string }> {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  headers: T[];
  data: IProduct[];
  fileName: string;
}

const ExportDialog = <T extends { key: string; label: string }>({ isOpen, onOpenChange, headers, data, fileName }: ExportDialogProps<T>) => {
  const [selectedKeys, setSelectedKeys] = useState<string[]>(headers.map(h => h.key));

  const toggleKey = (key: string, checked: boolean) => {
    setSelectedKeys(prev => (checked ? [...prev, key] : prev.filter(k => k !== key)));
  };

  const handleExport = () => {
    const activeHeaders = headers.filter(h => selectedKeys.includes(h.key));
    const csvRows: string[] = [];
    csvRows.push(activeHeaders.map(h => `"${h.label}"`).join(','));
    for (const row of data) {
      const values = activeHeaders.map(h => {
        const raw = (row as unknown as Record<string, unknown>)[h.key];
        const str = raw === null || raw === undefined ? '' : typeof raw === 'object' ? JSON.stringify(raw) : String(raw);
        return `"${str.replace(/"/g, '""')}"`;
      });
      csvRows.push(values.join(','));
    }
    const csv = csvRows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName.replace(/\.xlsx$/i, '.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onOpenChange(false);
    handleSuccess('Export Successful');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-xl border border-white/20 bg-white/10 backdrop-blur-2xl shadow-xl text-white">
        <DialogHeader>
          <DialogTitle className="bg-clip-text bg-linear-to-r from-white to-blue-200 text-white">Export Data</DialogTitle>
          <DialogDescription className="text-white/70">Select the columns you want to include in the export.</DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[320px] w-full rounded-lg border border-white/20 bg-white/5 backdrop-blur-md p-4 mt-2">
          <div className="flex flex-col gap-2">
            {headers.map(h => (
              <label key={h.key} className="flex items-center gap-2 text-white/90">
                <Checkbox checked={selectedKeys.includes(h.key)} onCheckedChange={checked => toggleKey(h.key, !!checked)} />
                <span>{h.label}</span>
              </label>
            ))}
          </div>
        </ScrollArea>

        <p className="text-xs text-white/70 mt-2">
          Exporting <strong>{data.length}</strong> rows.
        </p>

        <DialogFooter className="gap-2 mt-2">
          <Button size="sm" variant="outlineWater" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="sm" variant="outlineGarden" disabled={selectedKeys.length === 0 || data.length === 0} onClick={handleExport}>
            <DownloadIcon className="w-4 h-4 mr-1" /> Export
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const AddNextComponents: React.FC = () => {
  const { toggleAddModal, isAddModalOpen, setProducts } = useProductsStore();
  const [addProduct, { isLoading }] = useAddProductMutation();
  const [newProduct, setNewProduct] = useState<IProduct>(defaultProduct);

  const session = useSession();
  const author_email = session?.data?.user?.email || '---';

  const handleFieldChange = (name: keyof IProduct, value: unknown) => {
    setNewProduct(prev => ({ ...prev, [name]: value }));
  };

  const handleAddProduct = async () => {
    try {
      const updateData = { ...newProduct };
      delete updateData._id;

      updateData.author_email = author_email;
      const addedProduct = await addProduct(updateData).unwrap();
      setProducts([addedProduct]);
      toggleAddModal(false);
      setNewProduct(defaultProduct);
      handleSuccess('Added Successfully');
    } catch (error: unknown) {
      console.error('Failed to add record:', error);
      let errMessage: string = 'An unknown error occurred.';
      if (isApiErrorResponse(error)) {
        errMessage = formatDuplicateKeyError(error.data.message) || 'An API error occurred.';
      } else if (error instanceof Error) {
        errMessage = error.message;
      }
      handleError(errMessage);
    }
  };

  const statusOptions = [
    { label: 'Active', value: 'active' },
    { label: 'Draft', value: 'draft' },
    { label: 'Archived', value: 'archived' },
  ];

  useEffect(() => {
    const updateDefaultData = { ...defaultProduct };
    setNewProduct(updateDefaultData);
  }, []);

  return (
    <Dialog open={isAddModalOpen} onOpenChange={toggleAddModal}>
      <DialogContent className="sm:max-w-[825px] rounded-xl border mt-[35px] border-white/20 bg-white/10 backdrop-blur-2xl shadow-2xl overflow-hidden transition-all duration-300 p-0">
        <ScrollArea className="h-[75vh] max-h-[calc(100vh-2rem)] rounded-xl">
          <DialogHeader className="p-6 pb-3">
            <DialogTitle className="text-xl font-semibold bg-clip-text text-transparent bg-linear-to-r from-white to-blue-200 drop-shadow-md">
              Add New Product
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4 px-6 text-white">
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <div className="col-span-3">
                <InputFieldForString
                  className="text-white"
                  id="name"
                  placeholder="Product Name"
                  value={newProduct.name}
                  onChange={value => handleFieldChange('name', value as string)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="slug" className="text-right">
                Slug
              </Label>
              <div className="col-span-3">
                <InputFieldForString
                  className="text-white"
                  id="slug"
                  placeholder="product-slug"
                  value={newProduct.slug}
                  onChange={value => handleFieldChange('slug', value as string)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="storeId" className="text-right">
                Store ID
              </Label>
              <div className="col-span-3">
                <InputFieldForString
                  className="text-white"
                  id="storeId"
                  placeholder="Store ID"
                  value={newProduct.storeId}
                  onChange={value => handleFieldChange('storeId', value as string)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="author_email" className="text-right">
                Author Email
              </Label>
              <div className="col-span-3">
                <InputFieldForEmail
                  readonly
                  className="text-white"
                  id="author_email"
                  value={author_email}
                  onChange={value => handleFieldChange('author_email', value as string)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="sku" className="text-right">
                SKU
              </Label>
              <div className="col-span-3">
                <InputFieldForString
                  className="text-white"
                  id="sku"
                  placeholder="SKU"
                  value={newProduct.sku}
                  onChange={value => handleFieldChange('sku', value as string)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-start gap-4 pr-1">
              <Label htmlFor="category" className="text-right pt-3">
                Category
              </Label>
              <div className="col-span-3">
                <StringArrayField
                  value={newProduct.category as unknown as string[]}
                  onChange={value => handleFieldChange('category', value as unknown as string)}
                  placeholder="Add category"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-start gap-4 pr-1">
              <Label htmlFor="description" className="text-right pt-3">
                Description
              </Label>
              <div className="col-span-3">
                <TextareaFieldForDescription
                  className="text-white"
                  id="description"
                  value={newProduct.description}
                  onChange={e => handleFieldChange('description', e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="price" className="text-right">
                Price
              </Label>
              <div className="col-span-3">
                <NumberInputFieldFloat id="price" value={newProduct.price} onChange={value => handleFieldChange('price', value as number)} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="discountPrice" className="text-right">
                Discount Price
              </Label>
              <div className="col-span-3">
                <NumberInputFieldFloat
                  id="discountPrice"
                  value={newProduct.discountPrice}
                  onChange={value => handleFieldChange('discountPrice', value as number)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="stock" className="text-right">
                Stock
              </Label>
              <div className="col-span-3">
                <NumberInputFieldInteger id="stock" value={newProduct.stock} onChange={value => handleFieldChange('stock', value as number)} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="status" className="text-right">
                Status
              </Label>
              <div className="col-span-3">
                <SelectField options={statusOptions} value={newProduct.status} onValueChange={value => handleFieldChange('status', value)} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-start gap-4 pr-1">
              <Label htmlFor="tags" className="text-right pt-3">
                Tags
              </Label>
              <div className="col-span-3">
                <StringArrayField value={newProduct.tags} onChange={value => handleFieldChange('tags', value)} placeholder="Add tag" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-start gap-4 pr-1">
              <Label className="text-right pt-3">Media IDs</Label>
              <div className="col-span-3">
                <ImageUploadManager
                  value={(newProduct.mediaIds || []).map(id => ({ url: id, name: id }))}
                  onChange={val =>
                    handleFieldChange(
                      'mediaIds',
                      val.map(v => v.url),
                    )
                  }
                  label="Product Images"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-start gap-4 pr-1">
              <Label htmlFor="variants" className="text-right pt-3">
                Variants
              </Label>
              <div className="col-span-3">
                <StringArrayField
                  value={newProduct.variants as unknown as string[]}
                  onChange={value => handleFieldChange('variants', value)}
                  placeholder="Add variant"
                />
              </div>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="p-6 pt-4 gap-3">
          <Button variant="outlineWater" onClick={() => toggleAddModal(false)} size="sm">
            Cancel
          </Button>
          <Button disabled={isLoading} onClick={handleAddProduct} variant="outlineGarden" size="sm">
            {isLoading ? 'Adding...' : 'Add Product'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const EditNextComponents: React.FC = () => {
  const { toggleEditModal, isEditModalOpen, selectedProduct, setSelectedProduct } = useProductsStore();

  const [updateProduct, { isLoading }] = useUpdateProductMutation();
  const [editedProduct, setProduct] = useState<IProduct>(defaultProduct);

  useEffect(() => {
    if (selectedProduct) {
      setProduct(selectedProduct);
    }
  }, [selectedProduct]);

  const handleFieldChange = (name: keyof IProduct, value: unknown) => {
    setProduct(prev => ({ ...prev, [name]: value }));
  };

  const handleEditProduct = async () => {
    if (!selectedProduct) return;
    try {
      const updateData = { ...editedProduct };
      delete updateData._id;
      delete updateData.createdAt;
      delete updateData.updatedAt;

      await updateProduct({
        id: selectedProduct._id,
        ...updateData,
      }).unwrap();

      toggleEditModal(false);
      handleSuccess('Edit Successful');
    } catch (error: unknown) {
      console.error('Failed to update record:', error);
      let errMessage: string = 'An unknown error occurred.';
      if (isApiErrorResponse(error)) {
        errMessage = formatDuplicateKeyError(error.data.message) || 'An API error occurred.';
      } else if (error instanceof Error) {
        errMessage = error.message;
      }
      handleError(errMessage);
    }
  };

  const statusOptions = [
    { label: 'Active', value: 'active' },
    { label: 'Draft', value: 'draft' },
    { label: 'Archived', value: 'archived' },
  ];

  return (
    <Dialog open={isEditModalOpen} onOpenChange={toggleEditModal}>
      <DialogContent className="sm:max-w-[825px] rounded-xl border mt-[35px] border-white/20 bg-white/10 backdrop-blur-2xl shadow-2xl overflow-hidden transition-all duration-300 p-0">
        <ScrollArea className="h-[75vh] max-h-[calc(100vh-2rem)] rounded-xl">
          <DialogHeader className="p-6 pb-3">
            <DialogTitle className="text-xl font-semibold bg-clip-text text-transparent bg-linear-to-r from-white to-blue-200 drop-shadow-md">
              Edit Product
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4 px-6 text-white">
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <div className="col-span-3">
                <InputFieldForString
                  className="text-white"
                  id="name"
                  placeholder="Product Name"
                  value={editedProduct.name}
                  onChange={value => handleFieldChange('name', value as string)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="slug" className="text-right">
                Slug
              </Label>
              <div className="col-span-3">
                <InputFieldForString
                  className="text-white"
                  id="slug"
                  placeholder="product-slug"
                  value={editedProduct.slug}
                  onChange={value => handleFieldChange('slug', value as string)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="storeId" className="text-right">
                Store ID
              </Label>
              <div className="col-span-3">
                <InputFieldForString
                  className="text-white"
                  id="storeId"
                  placeholder="Store ID"
                  value={editedProduct.storeId}
                  onChange={value => handleFieldChange('storeId', value as string)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="author_email" className="text-right">
                Author Email
              </Label>
              <div className="col-span-3">
                <InputFieldForEmail
                  readonly
                  className="text-white"
                  id="author_email"
                  value={editedProduct.author_email}
                  onChange={value => handleFieldChange('author_email', value as string)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="sku" className="text-right">
                SKU
              </Label>
              <div className="col-span-3">
                <InputFieldForString
                  className="text-white"
                  id="sku"
                  placeholder="SKU"
                  value={editedProduct.sku}
                  onChange={value => handleFieldChange('sku', value as string)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-start gap-4 pr-1">
              <Label htmlFor="category" className="text-right pt-3">
                Category
              </Label>
              <div className="col-span-3">
                <StringArrayField
                  value={editedProduct.category as unknown as string[]}
                  onChange={value => handleFieldChange('category', value as unknown as string)}
                  placeholder="Add category"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-start gap-4 pr-1">
              <Label htmlFor="description" className="text-right pt-3">
                Description
              </Label>
              <div className="col-span-3">
                <TextareaFieldForDescription
                  className="text-white"
                  id="description"
                  value={editedProduct.description}
                  onChange={e => handleFieldChange('description', e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="price" className="text-right">
                Price
              </Label>
              <div className="col-span-3">
                <NumberInputFieldFloat id="price" value={editedProduct.price} onChange={value => handleFieldChange('price', value as number)} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="discountPrice" className="text-right">
                Discount Price
              </Label>
              <div className="col-span-3">
                <NumberInputFieldFloat
                  id="discountPrice"
                  value={editedProduct.discountPrice}
                  onChange={value => handleFieldChange('discountPrice', value as number)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="stock" className="text-right">
                Stock
              </Label>
              <div className="col-span-3">
                <NumberInputFieldInteger id="stock" value={editedProduct.stock} onChange={value => handleFieldChange('stock', value as number)} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4 pr-1">
              <Label htmlFor="status" className="text-right">
                Status
              </Label>
              <div className="col-span-3">
                <SelectField options={statusOptions} value={editedProduct.status} onValueChange={value => handleFieldChange('status', value)} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-start gap-4 pr-1">
              <Label htmlFor="tags" className="text-right pt-3">
                Tags
              </Label>
              <div className="col-span-3">
                <StringArrayField value={editedProduct.tags} onChange={value => handleFieldChange('tags', value)} placeholder="Add tag" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-start gap-4 pr-1">
              <Label className="text-right pt-3">Media IDs</Label>
              <div className="col-span-3">
                <ImageUploadManager
                  value={(editedProduct.mediaIds || []).map(id => ({ url: id, name: id }))}
                  onChange={val =>
                    handleFieldChange(
                      'mediaIds',
                      val.map(v => v.url),
                    )
                  }
                  label="Product Images"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 items-start gap-4 pr-1">
              <Label htmlFor="variants" className="text-right pt-3">
                Variants
              </Label>
              <div className="col-span-3">
                <StringArrayField
                  value={editedProduct.variants as unknown as string[]}
                  onChange={value => handleFieldChange('variants', value)}
                  placeholder="Add variant"
                />
              </div>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="p-6 pt-4 gap-3">
          <Button
            variant="outlineWater"
            onClick={() => {
              toggleEditModal(false);
              setSelectedProduct(null);
            }}
            size="sm"
          >
            Cancel
          </Button>
          <Button disabled={isLoading} onClick={handleEditProduct} variant="outlineGarden" size="sm">
            {isLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

type Primitive = string | number | boolean | null | undefined;
type Arrayish = Array<string | number | boolean>;

const ViewNextComponents: React.FC = () => {
  const { selectedProduct, isViewModalOpen, toggleViewModal, setSelectedProduct } = useProductsStore();

  const { data: productData, refetch } = useGetProductByIdQuery(selectedProduct?._id, { skip: !selectedProduct?._id });

  useEffect(() => {
    if (selectedProduct?._id) refetch();
  }, [selectedProduct?._id, refetch]);

  useEffect(() => {
    if (productData?.data) setSelectedProduct(productData.data as IProduct);
  }, [productData, setSelectedProduct]);

  const formatDate = (d?: string | Date): string => {
    if (!d) return 'N/A';
    try {
      return format(new Date(d), 'MMM dd, yyyy');
    } catch {
      return 'Invalid';
    }
  };

  const DetailRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <div className="grid grid-cols-3 gap-2 py-2 border-b border-white/10">
      <span className="text-sm text-white/80">{label}</span>
      <span className="col-span-2 text-sm text-white">{(value ?? 'N/A') as Primitive}</span>
    </div>
  );

  const DetailRowArray: React.FC<{
    label: string;
    values?: Arrayish | null;
  }> = ({ label, values }) => <DetailRow label={label} value={values?.join(', ') || 'N/A'} />;

  const DetailRowImageArray: React.FC<{
    label: string;
    values?: string[] | null;
  }> = ({ label, values }) => (
    <div className="py-2 border-b border-white/10">
      <span className="text-sm text-white/80 mb-2 block">{label}</span>
      <div className="flex flex-wrap gap-2">
        {values && values.length > 0 ? (
          values.map((url, idx) => (
            <div key={idx} className="relative w-16 h-16 rounded-md overflow-hidden border border-white/20">
              <Image src={url} fill alt="Product Image" className="object-cover" unoptimized />
            </div>
          ))
        ) : (
          <span className="text-sm text-white/50">N/A</span>
        )}
      </div>
    </div>
  );

  return (
    <Dialog open={isViewModalOpen} onOpenChange={toggleViewModal}>
      <DialogContent className="sm:max-w-2xl mt-8 rounded-xl bg-white/10 backdrop-blur-2xl border border-white/20 text-white">
        <DialogHeader>
          <DialogTitle className="bg-clip-text text-transparent bg-linear-to-r from-white to-blue-200">Product Details</DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[520px] rounded-lg border border-white/10 bg-white/5 backdrop-blur-xl p-4 mt-3">
          {selectedProduct && (
            <>
              <DetailRow label="Name" value={selectedProduct.name} />
              <DetailRow label="Slug" value={selectedProduct.slug} />
              <DetailRow label="Store ID" value={selectedProduct.storeId} />
              <DetailRow label="Description" value={selectedProduct.description} />
              <DetailRow label="Price" value={selectedProduct.price} />
              <DetailRow label="Discount Price" value={selectedProduct.discountPrice} />
              <DetailRow label="SKU" value={selectedProduct.sku} />
              <DetailRow label="Stock" value={selectedProduct.stock} />
              <DetailRowArray
                label="Category"
                values={Array.isArray(selectedProduct.category) ? selectedProduct.category : [selectedProduct.category as unknown as string]}
              />
              <DetailRow label="Status" value={selectedProduct.status} />
              <DetailRow label="Author Email" value={selectedProduct.author_email} />
              <DetailRowArray label="Tags" values={selectedProduct.tags} />
              <DetailRowImageArray label="Images (Media IDs)" values={selectedProduct.mediaIds} />
              <DetailRowArray label="Variants" values={Array.isArray(selectedProduct.variants) ? (selectedProduct.variants as unknown as string[]) : []} />
              <DetailRow label="Created At" value={formatDate(selectedProduct.createdAt)} />
              <DetailRow label="Updated At" value={formatDate(selectedProduct.updatedAt)} />
            </>
          )}
        </ScrollArea>

        <DialogFooter className="gap-2">
          <Button
            variant="outlineWater"
            onClick={() => {
              toggleViewModal(false);
              setSelectedProduct(defaultProduct as IProduct);
            }}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const DeleteNextComponents: React.FC = () => {
  const { toggleDeleteModal, isDeleteModalOpen, selectedProduct, setSelectedProduct } = useProductsStore();

  const [deleteProduct, { isLoading }] = useDeleteProductMutation();

  const handleDelete = async () => {
    if (!selectedProduct) return;

    try {
      await deleteProduct({ id: selectedProduct._id }).unwrap();
      handleSuccess('Delete Successful');
      toggleDeleteModal(false);
      setSelectedProduct(defaultProduct as IProduct);
    } catch (error) {
      console.error('Failed to delete Product:', error);
      handleError('Failed to delete item. Please try again.');
    }
  };

  const handleCancel = () => {
    toggleDeleteModal(false);
    setSelectedProduct(defaultProduct as IProduct);
  };

  const displayName = selectedProduct?.name || 'this item';

  return (
    <Dialog open={isDeleteModalOpen} onOpenChange={toggleDeleteModal}>
      <DialogContent className="sm:max-w-md rounded-xl border border-white/20 bg-white/10 backdrop-blur-2xl shadow-xl text-white">
        <DialogHeader>
          <DialogTitle className="bg-clip-text text-transparent bg-linear-to-r from-white to-red-200">Confirm Deletion</DialogTitle>
        </DialogHeader>

        <p className="text-white/80 py-3">
          Are you sure you want to delete:&nbsp;
          <strong className="text-white">{displayName}</strong> ?
        </p>

        <DialogFooter className="gap-2">
          <Button variant="outlineWater" size="sm" onClick={handleCancel}>
            Cancel
          </Button>
          <Button variant="outlineFire" size="sm" disabled={isLoading} onClick={handleDelete}>
            {isLoading ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const BulkEditNextComponents: React.FC = () => {
  const { isBulkEditModalOpen, toggleBulkEditModal, bulkData, setBulkData } = useProductsStore();

  const [bulkUpdateProducts, { isLoading }] = useBulkUpdateProductsMutation();

  const handleFieldChange = (id: string, key: string, value: string) => {
    const updatedData = bulkData.map(item => (item._id === id ? { ...item, [key]: value } : item));
    setBulkData(updatedData);
  };

  const handleBulkEdit = async () => {
    if (!bulkData.length) return;
    try {
      const formatted = bulkData.map(({ _id, ...rest }) => ({
        id: _id,
        updateData: rest,
      }));
      await bulkUpdateProducts(formatted).unwrap();

      toggleBulkEditModal(false);
      setBulkData([]);
      handleSuccess('Bulk Update Successful');
    } catch (error) {
      console.error('Bulk Update Failed:', error);
      handleError('Failed to update selected items.');
    }
  };

  return (
    <Dialog open={isBulkEditModalOpen} onOpenChange={toggleBulkEditModal}>
      <DialogContent className="sm:max-w-xl rounded-xl border border-white/20 bg-white/10 backdrop-blur-2xl shadow-xl text-white">
        <DialogHeader>
          <DialogTitle className="bg-clip-text bg-linear-to-r from-white to-blue-200 text-white">Bulk Edit Products</DialogTitle>
        </DialogHeader>

        {bulkData.length > 0 && (
          <p className="text-white/80">
            Editing <strong>{bulkData.length}</strong> selected products.
          </p>
        )}

        <ScrollArea className="h-[420px] w-full rounded-lg border border-white/20 bg-white/5 backdrop-blur-md p-4 mt-3">
          <div className="flex flex-col gap-3">
            {bulkData.map((item, idx) => (
              <div key={item._id || idx} className="p-3 border border-white/20 rounded-lg bg-white/10 backdrop-blur-lg flex flex-col gap-3">
                <span className="font-medium text-white">
                  {idx + 1}. {String(item.name || '')}
                </span>

                <div className="flex items-center gap-3">
                  <Label className="min-w-[120px] text-white">Status</Label>
                  <Select onValueChange={v => handleFieldChange(item._id as string, 'status', v)} defaultValue={String(item.status ?? '')}>
                    <SelectTrigger className="w-[180px] bg-white/10 backdrop-blur-md border-white/30 text-white">
                      <SelectValue placeholder="Select…" />
                    </SelectTrigger>
                    <SelectContent className="border-white/20 bg-white/10 backdrop-blur-xl text-white">
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        <DialogFooter className="gap-2">
          <Button variant="outlineWater" size="sm" onClick={() => toggleBulkEditModal(false)}>
            Cancel
          </Button>
          <Button disabled={isLoading} onClick={handleBulkEdit} variant="outlineWater" size="sm">
            {isLoading ? 'Updating…' : 'Update Selected'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const BulkDeleteNextComponents: React.FC = () => {
  const { isBulkDeleteModalOpen, toggleBulkDeleteModal, bulkData, setBulkData } = useProductsStore();

  const [bulkDeleteProducts, { isLoading }] = useBulkDeleteProductsMutation();

  const handleBulkDelete = async () => {
    if (!bulkData?.length) return;
    try {
      const ids = bulkData.map(item => item._id);
      await bulkDeleteProducts({ ids }).unwrap();

      toggleBulkDeleteModal(false);
      setBulkData([]);
      handleSuccess('Delete Successful');
    } catch (error) {
      console.error('Failed to delete products:', error);
      handleError('Failed to delete items. Please try again.');
    }
  };

  return (
    <Dialog open={isBulkDeleteModalOpen} onOpenChange={toggleBulkDeleteModal}>
      <DialogContent className="sm:max-w-md rounded-xl border border-white/20 bg-white/10 backdrop-blur-2xl shadow-xl text-white">
        <DialogHeader>
          <DialogTitle className="text-white bg-clip-text bg-linear-to-r from-white to-red-200">Confirm Deletion</DialogTitle>
        </DialogHeader>

        {bulkData?.length > 0 && (
          <p className="text-white/80 mt-2">
            You are deleting&nbsp;
            <strong>({bulkData.length})</strong> products.
          </p>
        )}

        <ScrollArea className="h-[420px] w-full rounded-lg border border-white/20 bg-white/5 backdrop-blur-md p-4 mt-3">
          <div className="flex flex-col gap-2">
            {bulkData.map((item, idx) => (
              <span key={(item._id as string) + idx} className="text-sm text-white/90">
                {idx + 1}. {String(item.name || '')}
              </span>
            ))}
          </div>
        </ScrollArea>

        <DialogFooter className="gap-2 mt-3">
          <Button variant="outlineWater" size="sm" onClick={() => toggleBulkDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="outlineFire" size="sm" disabled={isLoading} onClick={handleBulkDelete}>
            {isLoading ? 'Deleting…' : 'Delete Selected'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const BulkUpdateProducts: React.FC = () => {
  const { toggleBulkUpdateModal, isBulkUpdateModalOpen, bulkData, setBulkData } = useProductsStore();

  const [bulkUpdateProducts, { isLoading }] = useBulkUpdateProductsMutation();

  const handleBulkUpdate = async () => {
    if (!bulkData.length) return;
    try {
      const newBulkData = bulkData.map(({ _id, ...rest }) => ({
        id: _id,
        updateData: rest,
      }));
      await bulkUpdateProducts(newBulkData).unwrap();
      toggleBulkUpdateModal(false);
      setBulkData([]);
      handleSuccess('Update Successful');
    } catch (error) {
      console.error('Failed to edit products:', error);
      handleError('Failed to update items. Please try again.');
    }
  };

  const handleFieldChangeForAll = (value: string) => {
    setBulkData(
      bulkData.map(product => ({
        ...product,
        status: value,
      })) as IProduct[],
    );
  };

  return (
    <Dialog open={isBulkUpdateModalOpen} onOpenChange={toggleBulkUpdateModal}>
      <DialogContent className="sm:max-w-lg rounded-xl border border-white/20 bg-white/10 backdrop-blur-2xl shadow-xl transition-all text-white">
        <DialogHeader>
          <DialogTitle className="bg-clip-text bg-linear-to-r from-white to-blue-200 text-white">Confirm Bulk Update</DialogTitle>
        </DialogHeader>

        {bulkData.length > 0 && (
          <div className="space-y-3">
            <p className="pt-2 text-white/80">
              You are about to update <span className="font-semibold text-white">({bulkData.length})</span> products.
            </p>

            <div className="flex items-center justify-between rounded-lg p-3 bg-white/5 border border-white/10 backdrop-blur-md">
              <p className="text-white/90">
                Set all <span className="font-semibold text-blue-300">Status</span> to
              </p>

              <Select onValueChange={value => handleFieldChangeForAll(value)} defaultValue={(productsSelectorArr[0] as string) || ''}>
                <SelectTrigger className="w-[180px] border-white/20 bg-white/10 text-white backdrop-blur-md">
                  <SelectValue placeholder="Select value" />
                </SelectTrigger>
                <SelectContent className="border-white/20 bg-white/10 backdrop-blur-xl text-white">
                  {productsSelectorArr?.map((option, index) => (
                    <SelectItem key={option + index} value={option} className="cursor-pointer hover:bg-white/20 text-white">
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        <ScrollArea className="h-[300px] w-full rounded-xl border border-white/10 bg-white/5 backdrop-blur-md p-4 mt-3">
          <div className="flex flex-col gap-2">
            {bulkData.map((item, idx) => (
              <div
                key={(item._id as string) || idx}
                className="flex justify-between items-center text-white/90 rounded-md p-2 bg-white/5 border border-white/10"
              >
                <span>
                  {idx + 1}. {(item.name as string) || ''}
                </span>
                <span className="text-blue-300">{item.name as string}</span>
              </div>
            ))}
          </div>
        </ScrollArea>

        <DialogFooter className="gap-2 mt-4">
          <Button variant="outlineWater" className="text-white hover:text-white" onClick={() => toggleBulkUpdateModal(false)}>
            Cancel
          </Button>
          <Button
            disabled={isLoading}
            onClick={handleBulkUpdate}
            className="px-6 py-2 bg-green-600/80 hover:bg-green-600 border border-green-400 text-white hover:shadow-md backdrop-blur-xl"
          >
            {isLoading ? 'Updating...' : 'Update Selected'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const BulkDynamicUpdateNextComponents: React.FC = () => {
  const [newItemTags, setNewItemTags] = useState<string[]>([]);
  const { toggleBulkDynamicUpdateModal, isBulkDynamicUpdateModal, bulkData, setBulkData } = useProductsStore();

  const [bulkUpdateProducts, { isLoading }] = useBulkUpdateProductsMutation();

  const handleBulkEditProducts = async () => {
    if (!bulkData.length) return;
    try {
      const newBulkData = bulkData.map(({ _id, ...rest }) => ({
        id: _id,
        updateData: { ...rest, tags: newItemTags },
      }));

      await bulkUpdateProducts(newBulkData).unwrap();
      toggleBulkDynamicUpdateModal(false);
      setBulkData([]);
      setNewItemTags([]);
      handleSuccess('Update Successful');
    } catch (error) {
      console.error('Failed to edit products:', error);
      handleError('Failed to update items. Please try again.');
    }
  };

  return (
    <Dialog open={isBulkDynamicUpdateModal} onOpenChange={toggleBulkDynamicUpdateModal}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Dynamic Update</DialogTitle>
        </DialogHeader>
        {bulkData.length > 0 && (
          <div>
            <p className="pt-2">
              You are about to update <span className="font-semibold">({bulkData.length})</span> products.
            </p>
            <div className="w-full flex items-center justify-between pt-2">
              <DynamicDataSelect label="Update all tags as" newItemTags={newItemTags as string[]} setNewItemTags={setNewItemTags} />
            </div>
          </div>
        )}
        <ScrollArea className="h-[400px] w-full rounded-md border p-4">
          <div className="flex flex-col gap-2">
            {bulkData.map((product, idx) => (
              <div key={(product._id as string) || idx} className="flex items-start mb-2 justify-between flex-col">
                <div className="flex flex-col">
                  <span>
                    {idx + 1}. {(product.name as string) || ''}
                  </span>
                  <span className="text-xs mt-0 text-blue-500">Will be updated to: {newItemTags.join(', ') || 'N/A'}</span>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" onClick={() => toggleBulkDynamicUpdateModal(false)} className="cursor-pointer border-slate-400 hover:border-slate-500">
            Cancel
          </Button>
          <Button
            disabled={isLoading}
            variant="outline"
            onClick={handleBulkEditProducts}
            className="text-green-500 hover:text-green-600 cursor-pointer bg-green-100 hover:bg-green-200 border border-green-300 hover:border-green-400"
          >
            {isLoading ? 'Updating...' : 'Update Selected'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

interface SearchBoxProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  debounceTime?: number;
}

const SearchBox: React.FC<SearchBoxProps> = ({ onSearch, placeholder = 'Search...', autoFocus = false, debounceTime = 500 }) => {
  const [query, setQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    setIsTyping(true);
    debounceTimerRef.current = setTimeout(() => {
      onSearch(query);
      setIsTyping(false);
    }, debounceTime);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [query, debounceTime, onSearch]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      onSearch(query);
      setIsTyping(false);
    }
  };

  const handleClearSearch = () => {
    setQuery('');
    onSearch('');
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div className="relative w-full mb-4">
      <div className="relative flex items-center">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <Search size={18} className="text-gray-400" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full py-2 pl-10 pr-10 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
        />
        {query.length > 0 && (
          <button onClick={handleClearSearch} className="absolute inset-y-0 right-0 flex items-center pr-3" aria-label="Clear search">
            <X size={18} className="text-gray-400 hover:text-gray-600" />
          </button>
        )}
        {isTyping && query.length > 0 && (
          <div className="absolute inset-y-0 right-10 flex items-center pr-3">
            <div className="w-4 h-4 border-2 border-t-primary border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
          </div>
        )}
      </div>
    </div>
  );
};

interface TooManyRequestsProps {
  message?: string;
  retrySeconds?: number;
}

const TooManyRequests: React.FC<TooManyRequestsProps> = ({ message = 'Too many requests. Please try again later.', retrySeconds = 30 }) => {
  const [countdown, setCountdown] = useState(retrySeconds);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleRetry = () => window.location.reload();

  const containerVariants = {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
    exit: { opacity: 0, scale: 0.9, transition: { duration: 0.3 } },
  };

  const pulseVariants = {
    initial: { scale: 1 },
    animate: {
      scale: [1, 1.05, 1],
      transition: {
        repeat: Infinity,
        repeatType: 'reverse',
        duration: 2,
      } as const,
    },
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 px-4">
      <motion.div className="w-full max-w-md" variants={containerVariants} initial="initial" animate="animate" exit="exit">
        <div className="bg-white rounded-xl shadow-xl overflow-hidden">
          <div className="bg-red-50 px-6 py-4 flex items-center justify-center">
            <motion.div variants={pulseVariants} initial="initial" animate="animate">
              <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </motion.div>
          </div>
          <div className="px-6 py-8">
            <motion.h3
              className="text-xl md:text-2xl font-bold text-center text-gray-800 mb-6"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {message}
            </motion.h3>
            <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-red-400 rounded-full"
                  initial={{ width: '100%' }}
                  animate={{
                    width: `${(countdown / retrySeconds) * 100}%`,
                  }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <div className="flex justify-center mt-6">
                <button
                  onClick={handleRetry}
                  disabled={countdown > 0}
                  className={`cursor-pointer px-6 py-3 rounded-lg text-white font-medium transition-all duration-150 transform hover:scale-105 ${
                    countdown > 0 ? 'bg-gray-400 cursor-text' : 'bg-red-500 hover:bg-red-600 shadow-md hover:shadow-lg'
                  }`}
                >
                  {countdown > 0 ? `Retry in ${countdown}s` : 'Try Again'}
                </button>
              </div>
            </motion.div>
          </div>
          <div className="bg-gray-50 px-6 py-4 text-sm text-center text-gray-500">If the problem persists, please contact support.</div>
        </div>
      </motion.div>
    </div>
  );
};

type FilterPayload = { type: 'month'; value: { start: string; end: string } } | { type: 'range'; value: { start: string; end: string } };

interface FilterDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onApplyFilter: (filter: FilterPayload) => void;
  onClearFilter: () => void;
  initialFilter?: FilterPayload;
}

const FilterDialog: React.FC<FilterDialogProps> = ({ isOpen, onOpenChange, onApplyFilter, onClearFilter, initialFilter }) => {
  const [activeTab, setActiveTab] = useState('month');
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [tempDateRange, setTempDateRange] = useState<DateRange | undefined>();

  useEffect(() => {
    if (isOpen) {
      if (initialFilter) {
        if (initialFilter.type === 'month') {
          setActiveTab('month');
          setSelectedMonth(format(new Date(initialFilter.value.start), 'yyyy-MM'));
          setDateRange(undefined);
        } else if (initialFilter.type === 'range') {
          setActiveTab('range');
          setDateRange({
            from: new Date(initialFilter.value.start),
            to: new Date(initialFilter.value.end),
          });
          setSelectedMonth('');
        }
      } else {
        setSelectedMonth('');
        setDateRange(undefined);
      }
      setTempDateRange(dateRange);
    }
  }, [initialFilter, isOpen, dateRange]);

  useEffect(() => {
    if (isCalendarOpen) {
      setTempDateRange(dateRange);
    }
  }, [isCalendarOpen, dateRange]);

  const monthOptions = useMemo(() => {
    const options = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const date = subMonths(now, i);
      options.push({
        label: format(date, 'MMMM yyyy'),
        value: format(date, 'yyyy-MM'),
      });
    }
    return options;
  }, []);

  const handleApply = () => {
    if (activeTab === 'month' && selectedMonth) {
      const monthDate = new Date(selectedMonth);
      const startDate = startOfMonth(monthDate);
      const endDate = endOfMonth(monthDate);
      onApplyFilter({
        type: 'month',
        value: {
          start: format(startDate, 'yyyy-MM-dd'),
          end: format(endDate, 'yyyy-MM-dd'),
        },
      });
    } else if (activeTab === 'range' && dateRange?.from && dateRange?.to) {
      onApplyFilter({
        type: 'range',
        value: {
          start: format(dateRange.from, 'yyyy-MM-dd'),
          end: format(dateRange.to, 'yyyy-MM-dd'),
        },
      });
    }
    onOpenChange(false);
  };

  const handleClear = () => {
    onClearFilter();
    setSelectedMonth('');
    setDateRange(undefined);
    setTempDateRange(undefined);
    onOpenChange(false);
  };

  const handleCalendarUpdate = () => {
    setDateRange(tempDateRange);
    setIsCalendarOpen(false);
  };

  const handleCalendarClose = () => {
    setTempDateRange(dateRange);
    setIsCalendarOpen(false);
  };

  const isApplyDisabled = (activeTab === 'month' && !selectedMonth) || (activeTab === 'range' && (!dateRange?.from || !dateRange?.to));
  const isCalendarUpdateDisabled = !tempDateRange?.from || !tempDateRange?.to;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[425px] rounded-xl border border-white/20 bg-white/10 backdrop-blur-2xl shadow-xl transition-all text-white">
          <DialogHeader className="pb-3">
            <DialogTitle className="text-white bg-clip-text bg-linear-to-r from-white to-blue-200">Filter Products</DialogTitle>
            <DialogDescription className="text-white/70">Select a filter option to narrow down data.</DialogDescription>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-white/10 backdrop-blur-lg rounded-lg text-white border border-white/20">
              <TabsTrigger value="month" className="data-[state=active]:bg-white/20 data-[state=active]:shadow-none text-white">
                By Month
              </TabsTrigger>
              <TabsTrigger value="range" className="data-[state=active]:bg-white/20 data-[state=active]:shadow-none text-white">
                By Date Range
              </TabsTrigger>
            </TabsList>

            <TabsContent value="month" className="py-4">
              <div className="grid gap-2">
                <Label htmlFor="month-select" className="text-white">
                  Select Month
                </Label>
                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                  <SelectTrigger id="month-select" className="text-white border border-white/20 bg-white/5">
                    <SelectValue placeholder="Choose a month" />
                  </SelectTrigger>
                  <SelectContent className="bg-white/20 backdrop-blur-xl text-white border border-white/20">
                    {monthOptions.map(option => (
                      <SelectItem key={option.value} value={option.value} className="focus:bg-white/30">
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </TabsContent>

            <TabsContent value="range" className="py-4">
              <div className="grid gap-2">
                <Label className="text-white">Select Date Range</Label>
                <Button id="date" variant="outlineGlassy" onClick={() => setIsCalendarOpen(true)}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, 'LLL dd, y')} - {format(dateRange.to, 'LLL dd, y')}
                      </>
                    ) : (
                      format(dateRange.from, 'LLL dd, y')
                    )
                  ) : (
                    <span>Pick a date range</span>
                  )}
                </Button>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-2 gap-2">
            <Button size="sm" variant="outlineFire" onClick={handleClear}>
              Clear Filter
            </Button>
            <Button size="sm" variant="outlineGarden" disabled={isApplyDisabled} onClick={handleApply}>
              Apply Filter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCalendarOpen} onOpenChange={handleCalendarClose}>
        <DialogContent className="p-2 rounded-xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-lg md:p-4 max-w-[608px] min-w-[608px] w-[608px] text-white">
          <DialogTitle className="text-white">Select Date Range</DialogTitle>
          <Calendar mode="range" selected={tempDateRange} onSelect={setTempDateRange} numberOfMonths={2} />

          <DialogFooter className="mt-4 flex justify-end gap-2">
            <Button variant="outlineWater" size="sm" onClick={handleCalendarClose}>
              Close
            </Button>
            <Button variant="outlineGarden" size="sm" disabled={isCalendarUpdateDisabled} onClick={handleCalendarUpdate}>
              Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

type DisplayableProductsKeys = 'name' | 'sku' | 'category' | 'price' | 'stock' | 'status' | 'createdAt';
type ColumnVisibilityState = Record<DisplayableProductsKeys, boolean>;

const ViewTableNextComponents: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState<{
    key: DisplayableProductsKeys;
    direction: 'asc' | 'desc';
  } | null>(null);

  const [isExportDialogOpen, setExportDialogOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const {
    setSelectedProduct,
    toggleBulkEditModal,
    toggleBulkUpdateModal,
    toggleViewModal,
    queryPramsLimit,
    queryPramsPage,
    queryPramsQ,
    toggleEditModal,
    toggleDeleteModal,
    bulkData,
    setBulkData,
    setQueryPramsLimit,
    setQueryPramsPage,
    toggleBulkDeleteModal,
  } = useProductsStore();

  const {
    data: getResponseData,
    isLoading,
    isError,
    error,
  } = useGetProductsQuery({
    q: queryPramsQ,
    limit: queryPramsLimit,
    page: queryPramsPage,
  });

  const allData: IProduct[] = useMemo(() => getResponseData?.data?.products || getResponseData?.data || [], [getResponseData]);

  const tableHeaders: { key: DisplayableProductsKeys; label: string }[] = useMemo(
    () => [
      { key: 'name', label: 'Name' },
      { key: 'sku', label: 'SKU' },
      { key: 'category', label: 'Category' },
      { key: 'price', label: 'Price' },
      { key: 'stock', label: 'Stock' },
      { key: 'status', label: 'Status' },
      { key: 'createdAt', label: 'Created At' },
    ],
    [],
  );

  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>(() => {
    const initialState = {} as ColumnVisibilityState;
    let counter = 0;
    for (const header of tableHeaders) {
      if (counter > 3) {
        initialState[header.key] = false;
      } else {
        initialState[header.key] = true;
      }
      counter++;
    }
    return initialState;
  });

  const visibleHeaders = useMemo(() => tableHeaders.filter(header => columnVisibility[header.key]), [columnVisibility, tableHeaders]);

  const formatDate = (date?: Date | string) => {
    if (!date) return 'N/A';
    try {
      return format(new Date(date), 'MMM dd, yyyy');
    } catch {
      return 'Invalid Date';
    }
  };

  const handleSort = (key: DisplayableProductsKeys) => {
    setSortConfig(prev => (prev?.key === key ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' } : { key, direction: 'asc' }));
  };

  const sortedData = useMemo(() => {
    if (!sortConfig) return allData;
    return [...allData].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      if (aValue === undefined || aValue === null) return 1;
      if (bValue === undefined || bValue === null) return -1;
      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [allData, sortConfig]);

  const handleSelectAll = (isChecked: boolean) => setBulkData(isChecked ? allData : []);
  const handleSelectRow = (isChecked: boolean, item: IProduct) => setBulkData(isChecked ? [...bulkData, item] : bulkData.filter(i => i._id !== item._id));

  const renderActions = (item: IProduct) => {
    return (
      <div className="flex justify-end items-center">
        <div className="hidden md:flex gap-2">
          <Button
            variant="outlineWater"
            className="min-w-[8px]"
            size="sm"
            onClick={() => {
              setSelectedProduct(item);
              toggleViewModal(true);
            }}
          >
            <EyeIcon className="w-4 h-4" />
          </Button>
          <Button
            variant="outlineWater"
            className="min-w-[8px]"
            size="sm"
            onClick={() => {
              setSelectedProduct(item);
              toggleEditModal(true);
            }}
          >
            <PencilIcon className="w-4 h-4" />
          </Button>
          <Button
            variant="destructive"
            className="min-w-[8px]"
            size="sm"
            onClick={() => {
              setSelectedProduct(item);
              toggleDeleteModal(true);
            }}
          >
            <TrashIcon className="w-4 h-4" />
          </Button>
        </div>

        <div className="md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button size="icon" variant="outlineWater" className="min-w-[8px] rounded-full border-none">
                <MoreHorizontalIcon className="h-4 w-4" />
              </Button>
            </SheetTrigger>

            <SheetContent
              side="bottom"
              className={cn(
                'w-full backdrop-blur-xl bg-white/10 border-t border-white/20 text-white shadow-2xl',
                'rounded-t-2xl p-4 flex flex-col space-y-4 animate-in slide-in-from-bottom',
              )}
            >
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-base font-semibold text-white/90">Actions</h2>
              </div>

              <Button
                variant="outlineWater"
                size="sm"
                onClick={() => {
                  setSelectedProduct(item);
                  toggleViewModal(true);
                  setOpen(false);
                }}
              >
                <EyeIcon className="w-4 h-4 mr-2" /> View
              </Button>

              <Button
                variant="outlineWater"
                size="sm"
                onClick={() => {
                  setSelectedProduct(item);
                  toggleEditModal(true);
                  setOpen(false);
                }}
              >
                <PencilIcon className="w-4 h-4 mr-2" /> Edit
              </Button>

              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  setSelectedProduct(item);
                  toggleDeleteModal(true);
                  setOpen(false);
                }}
              >
                <TrashIcon className="w-4 h-4 mr-2" /> Delete
              </Button>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    );
  };

  const renderTableRows = () =>
    sortedData.map((item: IProduct) => (
      <TableRow key={item._id}>
        <TableCell>
          <Checkbox onCheckedChange={checked => handleSelectRow(!!checked, item)} checked={bulkData.some(i => i._id === item._id)} />
        </TableCell>
        {visibleHeaders.map(header => (
          <TableCell key={header.key}>
            {header.key === 'createdAt'
              ? formatDate(item.createdAt)
              : header.key === 'category'
                ? Array.isArray(item.category)
                  ? item.category.join(', ')
                  : String(item.category || '')
                : String(item[header.key] ?? '')}
          </TableCell>
        ))}
        <TableCell className="text-right max-w-[10px]">{renderActions(item)}</TableCell>
      </TableRow>
    ));

  if (isLoading) return <LoadingComponent />;
  if (isError) return <ErrorMessageComponent message={error?.toString() || 'An error occurred'} />;

  return (
    <div className="w-full flex flex-col">
      <div className="w-full my-4">
        <div className="w-full flex md:flex-row items-center justify-between gap-4 pb-2 border-b">
          <div className="flex items-center gap-2 justify-start w-full">
            <Label>Selected:</Label>
            <span className="text-sm text-slate-300">({bulkData.length})</span>
          </div>

          <div className="hidden md:flex items-center justify-end w-full gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outlineWater" size="sm">
                  <MoreHorizontalIcon className="w-4 h-4 mr-2" />
                  Columns
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Toggle Columns</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {tableHeaders.map(header => (
                  <DropdownMenuCheckboxItem
                    key={header.key}
                    className="capitalize"
                    checked={columnVisibility[header.key]}
                    onCheckedChange={value =>
                      setColumnVisibility(prev => ({
                        ...prev,
                        [header.key]: !!value,
                      }))
                    }
                  >
                    {header.label}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button size="sm" variant="outlineWater" onClick={() => setExportDialogOpen(true)} disabled={bulkData.length === 0}>
              <DownloadIcon className="w-4 h-4 mr-1" /> Export
            </Button>
            <Button size="sm" variant="outlineWater" onClick={() => toggleBulkUpdateModal(true)} disabled={bulkData.length === 0}>
              <PencilIcon className="w-4 h-4 mr-1" /> B.Update
            </Button>
            <Button size="sm" variant="outlineWater" onClick={() => toggleBulkEditModal(true)} disabled={bulkData.length === 0}>
              <PencilIcon className="w-4 h-4 mr-1" /> B.Edit
            </Button>
            <Button size="sm" variant="destructive" onClick={() => toggleBulkDeleteModal(true)} disabled={bulkData.length === 0}>
              <TrashIcon className="w-4 h-4 mr-1" /> B.Delete
            </Button>
          </div>

          <div className="flex md:hidden justify-end w-full">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button size="icon" variant="outlineWater" className="rounded-full backdrop-blur-md bg-white/10 border-white/20 min-w-[8px]">
                  <MoreHorizontalIcon className="h-5 w-5" />
                </Button>
              </SheetTrigger>

              <SheetContent
                side="right"
                className={cn(
                  'w-64 sm:w-72 backdrop-blur-xl bg-white/10 border border-white/20 text-white shadow-2xl',
                  'rounded-l-2xl p-4 flex flex-col space-y-4',
                )}
              >
                <SheetHeader className="flex justify-between items-center">
                  <SheetTitle className="text-lg font-semibold text-white/90"></SheetTitle>
                </SheetHeader>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outlineWater" size="sm" className="justify-start">
                      Columns
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Toggle Columns</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {tableHeaders.map(header => (
                      <DropdownMenuCheckboxItem
                        key={header.key}
                        className="capitalize"
                        checked={columnVisibility[header.key]}
                        onCheckedChange={value =>
                          setColumnVisibility(prev => ({
                            ...prev,
                            [header.key]: !!value,
                          }))
                        }
                      >
                        {header.label}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button size="sm" variant="outlineWater" onClick={() => setExportDialogOpen(true)} disabled={bulkData.length === 0}>
                  <DownloadIcon className="w-4 h-4 mr-1" /> Export
                </Button>
                <Button size="sm" variant="outlineWater" onClick={() => toggleBulkUpdateModal(true)} disabled={bulkData.length === 0}>
                  <PencilIcon className="w-4 h-4 mr-1" /> B.Update
                </Button>
                <Button size="sm" variant="outlineWater" onClick={() => toggleBulkEditModal(true)} disabled={bulkData.length === 0}>
                  <PencilIcon className="w-4 h-4 mr-1" /> B.Edit
                </Button>
                <Button size="sm" variant="destructive" onClick={() => toggleBulkDeleteModal(true)} disabled={bulkData.length === 0}>
                  <TrashIcon className="w-4 h-4 mr-1" /> B.Delete
                </Button>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {allData.length === 0 ? (
        <div className="py-12 text-center text-2xl text-slate-300">Ops! Nothing was found.</div>
      ) : (
        <Table className="min-w-max border">
          <>
            <TableHeader>
              <TableRow className="bg-blue-300/40 text-white font-bold">
                <TableHead>
                  <Checkbox onCheckedChange={checked => handleSelectAll(!!checked)} checked={bulkData.length === allData.length && allData.length > 0} />
                </TableHead>
                {visibleHeaders.map(({ key, label }) => (
                  <TableHead key={key} className="cursor-pointer bg-accent-100/60 text-slate-50 font-bold whitespace-nowrap" onClick={() => handleSort(key)}>
                    {label}
                    {sortConfig?.key === key && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                  </TableHead>
                ))}
                <TableHead className="text-right bg-accent-100/60 text-slate-50 font-bold whitespace-nowrap">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>{renderTableRows()}</TableBody>
          </>
        </Table>
      )}

      <Pagination
        currentPage={queryPramsPage}
        itemsPerPage={queryPramsLimit}
        onPageChange={page => setQueryPramsPage(page)}
        totalItems={getResponseData?.data?.total || 0}
      />

      <div className="max-w-xs flex items-center self-center justify-between pl-2 gap-4 border rounded-lg w-full mx-auto mt-8">
        <Label htmlFor="set-limit" className="text-right text-slate-50 font-normal pl-3">
          Products per page
        </Label>
        <Select
          onValueChange={value => {
            setQueryPramsLimit(Number(value));
            setQueryPramsPage(1);
          }}
          defaultValue={queryPramsLimit.toString()}
        >
          <SelectTrigger className="border-0">
            <SelectValue placeholder="Select" />
          </SelectTrigger>
          <SelectContent>
            {pageLimitArr.map(i => (
              <SelectItem key={i} value={i.toString()} className="cursor-pointer">
                {i}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <ExportDialog
        isOpen={isExportDialogOpen}
        onOpenChange={setExportDialogOpen}
        headers={tableHeaders}
        data={bulkData}
        fileName={`Exported_Products_${new Date().toISOString()}.xlsx`}
      />
    </div>
  );
};

const MainNextPage: React.FC = () => {
  const [hashSearchText, setHashSearchText] = useState('');
  const [isFilterModalOpen, setFilterModalOpen] = useState(false);

  const { toggleAddModal, queryPramsLimit, queryPramsPage, queryPramsQ, setQueryPramsPage, setQueryPramsQ } = useProductsStore();

  const {
    data: getResponseData,
    isSuccess,
    isLoading,
    refetch,
    status: statusCode,
  } = useGetProductsQuery(
    { q: queryPramsQ, page: queryPramsPage, limit: queryPramsLimit },
    {
      selectFromResult: ({ data, isSuccess, isLoading, status, error }) => ({
        data,
        isSuccess,
        isLoading,
        status: 'status' in (error || {}) ? (error as FetchBaseQueryError).status : status,
        error,
      }),
    },
  );

  const activeFilter = useMemo(() => {
    if (queryPramsQ && queryPramsQ.startsWith('createdAt:range:')) {
      try {
        const datePart = queryPramsQ.split(':')[2];
        const [startDate, endDate] = datePart.split('_');
        return {
          isApplied: true,
          displayText: `Filtering from ${startDate} to ${endDate}`,
        };
      } catch {
        return { isApplied: false, displayText: '' };
      }
    }
    return { isApplied: false, displayText: '' };
  }, [queryPramsQ]);

  const handleSearch = (query: string) => {
    if (query !== hashSearchText) {
      setHashSearchText(query);
      setQueryPramsPage(1);
      setQueryPramsQ(query);
    }
  };

  const handleFilter = () => setFilterModalOpen(true);

  const handleApplyFilter = (filter: FilterPayload) => {
    const { start, end } = filter.value;
    const filterQuery = `createdAt:range:${start}_${end}`;

    setQueryPramsQ(filterQuery);
    setQueryPramsPage(1);
    refetch();
    handleSuccess('Filter Applied!');
  };

  const handleClearFilter = () => {
    setQueryPramsQ('');
    setQueryPramsPage(1);
    refetch();
    handleSuccess('Filter Cleared!');
  };

  const modals = [
    AddNextComponents,
    ViewNextComponents,
    BulkDeleteNextComponents,
    BulkEditNextComponents,
    EditNextComponents,
    DeleteNextComponents,
    BulkUpdateProducts,
    BulkDynamicUpdateNextComponents,
  ];

  let renderUI = (
    <div className="container mx-auto md:p-4">
      <div className="flex flex-col md:flex-row gap-2 justify-between items-center mb-6">
        <h1 className="h2 w-full text-white">
          Product Management {isSuccess && <sup className="text-xs text-gray-300">(total:{getResponseData?.data?.total || '00'})</sup>}
        </h1>

        <div className="w-full flex md:hidden justify-end">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outlineGlassy" size="icon">
                <Settings2 className="w-5 h-5" />
              </Button>
            </SheetTrigger>

            <SheetContent side="bottom" className="p-6 space-y-5 bg-white/10 backdrop-blur-xl border-t border-white/20 shadow-lg rounded-t-2xl">
              <SheetHeader>
                <SheetTitle className="text-white text-lg font-medium text-center">Product Actions</SheetTitle>
              </SheetHeader>

              <div className="flex flex-col gap-3">
                <Button size="sm" variant="outlineGlassy" onClick={handleFilter} disabled={isLoading} className="w-full">
                  <Filter className="w-4 h-4 mr-2" /> Filter
                </Button>

                <Button
                  size="sm"
                  variant="outlineGlassy"
                  onClick={() => {
                    refetch();
                    handleSuccess('Reloaded!');
                  }}
                  disabled={isLoading}
                  className="w-full"
                >
                  <RefreshCcw className="w-4 h-4 mr-2" /> Reload
                </Button>

                <Button size="sm" variant="outlineGarden" onClick={() => toggleAddModal(true)} className="w-full">
                  <PlusIcon className="w-4 h-4 mr-2" /> Add Product
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <div className="hidden md:flex flex-row gap-2 items-center justify-end w-full">
          <Button size="sm" variant="outlineWater" onClick={handleFilter} disabled={isLoading}>
            <Filter className="w-4 h-4 mr-2" /> Filter
          </Button>
          <Button
            size="sm"
            variant="outlineWater"
            onClick={() => {
              refetch();
              handleSuccess('Reloaded!');
            }}
            disabled={isLoading}
          >
            <IoReloadCircleOutline className="w-4 h-4 mr-2" /> Reload
          </Button>
          <Button size="sm" variant="outlineGarden" onClick={() => toggleAddModal(true)}>
            <PlusIcon className="w-4 h-4 mr-2" /> Add Product
          </Button>
        </div>
      </div>

      <SearchBox onSearch={handleSearch} placeholder="Search here ..." autoFocus={false} />

      {activeFilter.isApplied && (
        <div className="flex items-center justify-start my-4">
          <Badge
            variant="secondary"
            className="flex items-center gap-2 pl-3 pr-1 py-1 text-sm font-normal bg-white/10 backdrop-blur-xl border border-white/20 text-white shadow-md"
          >
            <span>{activeFilter.displayText}</span>
            <Button
              aria-label="Clear filter"
              variant="ghost"
              size="icon"
              className="h-6 w-6 rounded-full text-white hover:bg-white/20"
              onClick={handleClearFilter}
            >
              <XIcon className="h-4 w-4" />
            </Button>
          </Badge>
        </div>
      )}

      <div className="bg-white/5 backdrop-blur-md md:p-4 rounded-2xl shadow-md border border-white/10">
        <ViewTableNextComponents />
      </div>

      {modals.map((ModalComponent, index) => (
        <ModalComponent key={index} />
      ))}

      <FilterDialog isOpen={isFilterModalOpen} onOpenChange={setFilterModalOpen} onApplyFilter={handleApplyFilter} onClearFilter={handleClearFilter} />
    </div>
  );

  if (statusCode === 429) renderUI = <TooManyRequests />;

  return renderUI;
};

export default MainNextPage;
