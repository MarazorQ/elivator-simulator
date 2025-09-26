import { configureStore } from '@reduxjs/toolkit'
import { elevatorsApi } from '../api/elevatorsApi'

export const store = configureStore({
  reducer: {
    [elevatorsApi.reducerPath]: elevatorsApi.reducer,
  },
  middleware: (gDM) => gDM().concat(elevatorsApi.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
