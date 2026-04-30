// This file is use for rest api
import { apiSlice } from '@/redux/api/apiSlice';

// Use absolute paths with leading slash to ensure consistent behavior
export const cartoonsApi = apiSlice.injectEndpoints({
  endpoints: builder => ({
    getCartoons: builder.query({
      query: ({ page, limit, q }) => {
        let url = `/api/cartoons/v1?page=${page || 1}&limit=${limit || 10}`;
        if (q) {
          url += `&q=${encodeURIComponent(q)}`;
        }
        return url;
      },
      providesTags: [{ type: 'tagTypeCartoons', id: 'LIST' }],
    }),
    getCartoonsById: builder.query({
      query: id => `/api/cartoons/v1?id=${id}`,
    }),
    addCartoons: builder.mutation({
      query: newCartoon => ({
        url: '/api/cartoons/v1?',
        method: 'POST',
        body: newCartoon,
      }),
      invalidatesTags: [{ type: 'tagTypeCartoons' }],
    }),
    updateCartoons: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/cartoons/v1?`,
        method: 'PUT',
        body: { id: id, ...data },
      }),
      invalidatesTags: [{ type: 'tagTypeCartoons' }],
    }),
    deleteCartoons: builder.mutation({
      query: ({ id }) => ({
        url: `/api/cartoons/v1?`,
        method: 'DELETE',
        body: { id },
      }),
      invalidatesTags: [{ type: 'tagTypeCartoons' }],
    }),
    bulkUpdateCartoons: builder.mutation({
      query: bulkData => ({
        url: `/api/cartoons/v1?bulk=true`,
        method: 'PUT',
        body: bulkData,
      }),
      invalidatesTags: [{ type: 'tagTypeCartoons' }],
    }),
    bulkDeleteCartoons: builder.mutation({
      query: bulkData => ({
        url: `/api/cartoons/v1?bulk=true`,
        method: 'DELETE',
        body: bulkData,
      }),
      invalidatesTags: [{ type: 'tagTypeCartoons' }],
    }),
  }),
});

export const {
  useGetCartoonsQuery,
  useAddCartoonsMutation,
  useUpdateCartoonsMutation,
  useDeleteCartoonsMutation,
  useBulkUpdateCartoonsMutation,
  useBulkDeleteCartoonsMutation,
  useGetCartoonsByIdQuery,
} = cartoonsApi;
