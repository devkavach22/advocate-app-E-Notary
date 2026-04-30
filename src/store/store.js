import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import practiceAreaReducer from './practiceAreaSlice';
import adminReducer from './adminSlice';
import templateReducer from './templateSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    practiceArea: practiceAreaReducer,
    admin: adminReducer,
    template: templateReducer,
  },
});
