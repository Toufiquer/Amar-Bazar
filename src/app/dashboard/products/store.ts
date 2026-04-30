import { create } from 'zustand';

export interface IVariantOption {
  label?: string;
  price?: number;
  stock?: number;
  _id?: string;
  [key: string]: unknown;
}

export interface IVariant {
  name?: string;
  options?: IVariantOption[];
  _id?: string;
  [key: string]: unknown;
}

export interface IProduct {
  storeId: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice: number;
  sku: string;
  stock: number;
  category: string;
  tags: string[];
  mediaIds: string[];
  variants: IVariant[];
  status: string;
  author_email: string;
  createdAt?: Date;
  updatedAt?: Date;
  _id?: string;
}

export const defaultProduct: IProduct = {
  storeId: '',
  name: '',
  slug: '',
  description: '',
  price: 0,
  discountPrice: 0,
  sku: '',
  stock: 0,
  category: '',
  tags: [],
  mediaIds: [],
  variants: [],
  status: 'draft',
  author_email: '',
  createdAt: new Date(),
  updatedAt: new Date(),
  _id: '',
};

export const defaultPageNumber = 2;
export const queryParams = { q: '', page: 1, limit: defaultPageNumber };
export const pageLimitArr = [defaultPageNumber, 20, 30, 40, 50];
export const productsSelectorArr = ['active', 'draft', 'archived'];

export interface ProductsStore {
  queryPramsLimit: number;
  queryPramsPage: number;
  queryPramsQ: string;
  products: IProduct[];
  selectedProduct: IProduct | null;
  newProduct: Partial<IProduct>;
  isAddModalOpen: boolean;
  isViewModalOpen: boolean;
  isEditModalOpen: boolean;
  isDeleteModalOpen: boolean;
  setNewProduct: (payload: Partial<IProduct>) => void;
  isBulkEditModalOpen: boolean;
  isBulkUpdateModalOpen: boolean;
  isBulkDynamicUpdateModal: boolean;
  isBulkDeleteModalOpen: boolean;
  bulkData: IProduct[];
  setQueryPramsLimit: (payload: number) => void;
  setQueryPramsPage: (payload: number) => void;
  setQueryPramsQ: (payload: string) => void;
  setProducts: (products: IProduct[]) => void;
  setSelectedProduct: (product: IProduct | null) => void;
  toggleAddModal: (isOpen: boolean) => void;
  toggleViewModal: (isOpen: boolean) => void;
  toggleEditModal: (isOpen: boolean) => void;
  toggleDeleteModal: (isOpen: boolean) => void;
  toggleBulkEditModal: (isOpen: boolean) => void;
  toggleBulkUpdateModal: (isOpen: boolean) => void;
  toggleBulkDynamicUpdateModal: (isOpen: boolean) => void;
  toggleBulkDeleteModal: (isOpen: boolean) => void;
  setBulkData: (bulkData: IProduct[]) => void;
}

export const useProductsStore = create<ProductsStore>(set => ({
  queryPramsLimit: queryParams.limit,
  queryPramsPage: queryParams.page,
  queryPramsQ: queryParams.q,
  products: [],
  selectedProduct: null,
  newProduct: defaultProduct,
  isBulkEditModalOpen: false,
  isBulkDynamicUpdateModal: false,
  isBulkUpdateModalOpen: false,
  isBulkDeleteModalOpen: false,
  isAddModalOpen: false,
  isViewModalOpen: false,
  isEditModalOpen: false,
  isDeleteModalOpen: false,
  bulkData: [],
  setQueryPramsLimit: payload => set({ queryPramsLimit: payload }),
  setQueryPramsPage: payload => set({ queryPramsPage: payload }),
  setQueryPramsQ: payload => set({ queryPramsQ: payload }),
  setBulkData: bulkData => set({ bulkData }),
  setProducts: products => set({ products }),
  setSelectedProduct: product => set({ selectedProduct: product }),
  setNewProduct: payload => set({ newProduct: payload }),
  toggleAddModal: data => set({ isAddModalOpen: data }),
  toggleViewModal: data => set({ isViewModalOpen: data }),
  toggleEditModal: data => set({ isEditModalOpen: data }),
  toggleDeleteModal: data => set({ isDeleteModalOpen: data }),
  toggleBulkEditModal: data => set({ isBulkEditModalOpen: data }),
  toggleBulkUpdateModal: data => set({ isBulkUpdateModalOpen: data }),
  toggleBulkDynamicUpdateModal: data => set({ isBulkDynamicUpdateModal: data }),
  toggleBulkDeleteModal: data => set({ isBulkDeleteModalOpen: data }),
}));
