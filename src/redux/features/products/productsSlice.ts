/*
|-----------------------------------------
| setting up ProductsSlice for the App
| @author: Toufiquer Rahman<toufiquer.0@gmail.com>
| @copyright: Amar Cart, April, 2026
|-----------------------------------------
*/

import { apiSlice } from '@/redux/api/apiSlice';

export const productsApi = apiSlice.injectEndpoints({
  endpoints: builder => ({
    getProducts: builder.query({
      query: ({ page, limit, q }) => {
        let url = `/api/products/v1?page=${page || 1}&limit=${limit || 10}`;
        if (q) {
          url += `&q=${encodeURIComponent(q)}`;
        }
        return url;
      },
      providesTags: [{ type: 'tagTypeProducts' as const, id: 'LIST' }],
    }),
    getProductById: builder.query({
      query: id => `/api/products/v1?id=${id}`,
      providesTags: (result, error, id) => [{ type: 'tagTypeProducts' as const, id }],
    }),
    addProduct: builder.mutation({
      query: newProduct => ({
        url: '/api/products/v1',
        method: 'POST',
        body: newProduct,
      }),
      invalidatesTags: [{ type: 'tagTypeProducts' as const, id: 'LIST' }],
    }),
    updateProduct: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/products/v1`,
        method: 'PUT',
        body: { id, ...data },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'tagTypeProducts' as const, id },
        { type: 'tagTypeProducts' as const, id: 'LIST' },
      ],
    }),
    deleteProduct: builder.mutation({
      query: ({ id }) => ({
        url: `/api/products/v1`,
        method: 'DELETE',
        body: { id },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'tagTypeProducts' as const, id },
        { type: 'tagTypeProducts' as const, id: 'LIST' },
      ],
    }),
    bulkUpdateProducts: builder.mutation({
      query: bulkData => ({
        url: `/api/products/v1?bulk=true`,
        method: 'PUT',
        body: bulkData,
      }),
      invalidatesTags: [{ type: 'tagTypeProducts' as const, id: 'LIST' }],
    }),
    bulkDeleteProducts: builder.mutation({
      query: bulkData => ({
        url: `/api/products/v1?bulk=true`,
        method: 'DELETE',
        body: bulkData,
      }),
      invalidatesTags: [{ type: 'tagTypeProducts' as const, id: 'LIST' }],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductByIdQuery,
  useAddProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useBulkUpdateProductsMutation,
  useBulkDeleteProductsMutation,
} = productsApi;
