import { create } from 'zustand';

export interface StudentData {
  Name?: string;
  Class?: string;
  Roll?: string;
  _id?: string;
  [key: string]: unknown;
}

export interface ICartoons {
  title: string;
  email: string;
  'author-email': string;
  password: string;
  passcode: string;
  area: string;
  'sub-area': string[];
  'products-images': { url: string; name: string }[];
  'personal-image': { url: string; name: string };
  description: string;
  age: number;
  amount: number;
  isActive: boolean;
  'start-date': Date;
  'start-time': string;
  'schedule-date': { from?: Date; to?: Date; start?: Date; end?: Date };
  'schedule-time': { start: string; end: string };
  'favorite-color': string;
  number: string;
  profile: string;
  test: string;
  info: string;
  shift: string[];
  policy: boolean;
  hobbies: string[];
  ideas: string[];
  students: StudentData[];
  complexValue: {
    id: string;
    title: string;
    parent: {
      id: string;
      title: string;
      child: {
        id: string;
        title: string;
        child: string;
        note: string;
      };
      note: string;
    };
    note: string;
  };
  createdAt?: Date;
  updatedAt?: Date;
  _id?: string;
}

export const defaultCartoons: ICartoons = {
  title: '',
  email: '',
  'author-email': '',
  password: '',
  passcode: '',
  area: '',
  'sub-area': [],
  'products-images': [],
  'personal-image': { name: '', url: '' },
  description: '',
  age: 0,
  amount: 0,
  isActive: false,
  'start-date': new Date(),
  'start-time': '',
  'schedule-date': { from: new Date(), to: new Date(), start: new Date(), end: new Date() },
  'schedule-time': { start: '', end: '' },
  'favorite-color': '',
  number: '',
  profile: '',
  test: '',
  info: '',
  shift: [],
  policy: false,
  hobbies: [],
  ideas: [],
  students: [],
  complexValue: {
    id: '',
    title: '',
    parent: {
      id: '',
      title: '',
      child: {
        id: '',
        title: '',
        child: '',
        note: '',
      },
      note: '',
    },
    note: '',
  },
  createdAt: new Date(),
  updatedAt: new Date(),
  _id: '',
};

export const defaultPageNumber = 2;
export const queryParams = { q: '', page: 1, limit: defaultPageNumber };
export const pageLimitArr = [defaultPageNumber, 20, 30, 40, 50];
export const cartoonsSelectorArr = ['Bangladesh', 'India', 'Pakistan', 'Canada'];

export interface CartoonsStore {
  queryPramsLimit: number;
  queryPramsPage: number;
  queryPramsQ: string;
  cartoons: ICartoons[];
  selectedCartoons: ICartoons | null;
  newCartoons: Partial<ICartoons>;
  isAddModalOpen: boolean;
  isViewModalOpen: boolean;
  isEditModalOpen: boolean;
  isDeleteModalOpen: boolean;
  setNewCartoons: React.Dispatch<React.SetStateAction<Partial<ICartoons>>>;
  isBulkEditModalOpen: boolean;
  isBulkUpdateModalOpen: boolean;
  isBulkDynamicUpdateModal: boolean;
  isBulkDeleteModalOpen: boolean;
  bulkData: ICartoons[];
  setQueryPramsLimit: (payload: number) => void;
  setQueryPramsPage: (payload: number) => void;
  setQueryPramsQ: (payload: string) => void;
  setCartoons: (Cartoons: ICartoons[]) => void;
  setSelectedCartoons: (Cartoons: ICartoons | null) => void;
  toggleAddModal: (isOpen: boolean) => void;
  toggleViewModal: (isOpen: boolean) => void;
  toggleEditModal: (isOpen: boolean) => void;
  toggleDeleteModal: (isOpen: boolean) => void;
  toggleBulkEditModal: (Cartoons: boolean) => void;
  toggleBulkUpdateModal: (Cartoons: boolean) => void;
  toggleBulkDynamicUpdateModal: (Cartoons: boolean) => void;
  toggleBulkDeleteModal: (Cartoons: boolean) => void;
  setBulkData: (bulkData: ICartoons[]) => void;
}

export const useCartoonsStore = create<CartoonsStore>(set => ({
  queryPramsLimit: queryParams.limit,
  queryPramsPage: queryParams.page,
  queryPramsQ: queryParams.q,
  cartoons: [],
  selectedCartoons: null,
  newCartoons: defaultCartoons,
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
  setCartoons: cartoons => set({ cartoons }),
  setSelectedCartoons: Cartoons => set({ selectedCartoons: Cartoons }),
  setNewCartoons: Cartoons =>
    set(state => ({
      newCartoons: typeof Cartoons === 'function' ? Cartoons(state.newCartoons) : Cartoons,
    })),
  toggleAddModal: data => set({ isAddModalOpen: data }),
  toggleViewModal: data => set({ isViewModalOpen: data }),
  toggleEditModal: data => set({ isEditModalOpen: data }),
  toggleDeleteModal: data => set({ isDeleteModalOpen: data }),
  toggleBulkEditModal: data => set({ isBulkEditModalOpen: data }),
  toggleBulkUpdateModal: data => set({ isBulkUpdateModalOpen: data }),
  toggleBulkDynamicUpdateModal: data => set({ isBulkDynamicUpdateModal: data }),
  toggleBulkDeleteModal: data => set({ isBulkDeleteModalOpen: data }),
}));
