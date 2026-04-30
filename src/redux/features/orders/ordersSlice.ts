/*
|-----------------------------------------
| setting up OrdersSlice for the App
| @author: Toufiquer Rahman<toufiquer.0@gmail.com>
| @copyright: Amar Cart, April, 2026
|-----------------------------------------
*/

import { apiSlice } from '@/redux/api/apiSlice';

export const ordersApi = apiSlice.injectEndpoints({
  endpoints: builder => ({
    getOrders: builder.query({
      query: ({ page, limit, q }) => {
        let url = `/api/orders/v1?page=${page || 1}&limit=${limit || 10}`;
        if (q) {
          url += `&q=${encodeURIComponent(q)}`;
        }
        return url;
      },
      providesTags: [{ type: 'tagTypeOrders' as const, id: 'LIST' }],
    }),
    getOrderById: builder.query({
      query: id => `/api/orders/v1?id=${id}`,
      providesTags: (result, error, id) => [{ type: 'tagTypeOrders' as const, id }],
    }),
    addOrder: builder.mutation({
      query: newOrder => ({
        url: '/api/orders/v1',
        method: 'POST',
        body: newOrder,
      }),
      invalidatesTags: [{ type: 'tagTypeOrders' as const, id: 'LIST' }],
    }),
    updateOrder: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/orders/v1`,
        method: 'PUT',
        body: { id, ...data },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'tagTypeOrders' as const, id },
        { type: 'tagTypeOrders' as const, id: 'LIST' },
      ],
    }),
    deleteOrder: builder.mutation({
      query: ({ id }) => ({
        url: `/api/orders/v1`,
        method: 'DELETE',
        body: { id },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'tagTypeOrders' as const, id },
        { type: 'tagTypeOrders' as const, id: 'LIST' },
      ],
    }),
    bulkUpdateOrders: builder.mutation({
      query: bulkData => ({
        url: `/api/orders/v1?bulk=true`,
        method: 'PUT',
        body: bulkData,
      }),
      invalidatesTags: [{ type: 'tagTypeOrders' as const, id: 'LIST' }],
    }),
    bulkDeleteOrders: builder.mutation({
      query: bulkData => ({
        url: `/api/orders/v1?bulk=true`,
        method: 'DELETE',
        body: bulkData,
      }),
      invalidatesTags: [{ type: 'tagTypeOrders' as const, id: 'LIST' }],
    }),
  }),
});

export const {
  useGetOrdersQuery,
  useGetOrderByIdQuery,
  useAddOrderMutation,
  useUpdateOrderMutation,
  useDeleteOrderMutation,
  useBulkUpdateOrdersMutation,
  useBulkDeleteOrdersMutation,
} = ordersApi;
