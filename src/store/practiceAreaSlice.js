import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

export const fetchPracticeAreas = createAsyncThunk(
  'practiceArea/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/advocates/practice-areas');
      const data = res.data;
      
      // API returns { grouped: [{ group, areas[] }] }
      if (Array.isArray(data.grouped)) return data.grouped;
      if (Array.isArray(data)) return data;
      return [];
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load practice areas.');
    }
  }
);

const practiceAreaSlice = createSlice({
  name: 'practiceArea',
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPracticeAreas.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchPracticeAreas.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchPracticeAreas.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default practiceAreaSlice.reducer;
