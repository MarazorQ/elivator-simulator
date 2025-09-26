import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { 
  SystemSnapshot, 
  HallCallRequest, 
  CarCallRequest, 
  ConfigRequest, 
  ApiResponse 
} from '@elevator-sim/shared'
import { getSocket } from './socket'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000/api'
const WS_BASE = import.meta.env.VITE_WS_BASE || 'http://localhost:3000'

export const elevatorsApi = createApi({
  reducerPath: 'elevatorsApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_BASE }),
  tagTypes: ['State'],
  endpoints: (builder) => ({
    getState: builder.query<SystemSnapshot, void>({
      query: () => `system/state`,
      async onCacheEntryAdded(_, { cacheDataLoaded, updateCachedData, cacheEntryRemoved }) {
        await cacheDataLoaded
        const socket = getSocket(WS_BASE)
        const listener = (payload: SystemSnapshot) => {
          updateCachedData(() => payload)
        }
        socket.on('state', listener)
        await cacheEntryRemoved
        socket.off('state', listener)
      },
      providesTags: ['State'],
    }),
    hallCall: builder.mutation<ApiResponse, HallCallRequest>({
      query: (body) => ({ url: `requests/hall`, method: 'POST', body }),
      invalidatesTags: ['State'],
    }),
    carCall: builder.mutation<ApiResponse, CarCallRequest>({
      query: (body) => ({ url: `requests/car`, method: 'POST', body }),
      invalidatesTags: ['State'],
    }),
    setConfig: builder.mutation<ApiResponse, ConfigRequest>({
      query: (body) => ({ url: `system/config`, method: 'POST', body }),
      invalidatesTags: ['State'],
    }),
  }),
})

export const { useGetStateQuery, useHallCallMutation, useCarCallMutation, useSetConfigMutation } = elevatorsApi
