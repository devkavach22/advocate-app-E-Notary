import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

export const fetchCounts = createAsyncThunk('admin/fetchCounts', async (_, { rejectWithValue }) => {
  try {
    return (await api.get('/admin/counts')).data?.data || {};
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load counts.');
  }
});

export const fetchAllAdvocates = createAsyncThunk('admin/fetchAllAdvocates', async (_, { rejectWithValue }) => {
  try {
    return (await api.get('/admin/advocates')).data?.data || [];
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load advocates.');
  }
});

export const fetchPendingAdvocates = createAsyncThunk('admin/fetchPendingAdvocates', async (_, { rejectWithValue }) => {
  try {
    return (await api.get('/admin/advocates/pending')).data?.data || [];
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load pending advocates.');
  }
});

export const verifyAdvocate = createAsyncThunk('admin/verifyAdvocate', async (id, { rejectWithValue }) => {
  try {
    await api.put(`/admin/advocate/${id}/verify`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Verification failed.');
  }
});

export const approveAdvocate = createAsyncThunk('admin/approveAdvocate', async (id, { rejectWithValue }) => {
  try {
    await api.put(`/admin/advocate/${id}/approve`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Approval failed.');
  }
});

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    pendingAdvocates: [],
    allAdvocates: [],
    counts: null,
    countsLoading: false,
    countsError: null,
    loading: false,
    error: null,
    verifying: null,
    approving: null,
    verifiedIds: [],   // ids that have been verified but not yet approved
  },
  reducers: {
    clearAdminError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      // counts
      .addCase(fetchCounts.pending, (state) => { state.countsLoading = true; })
      .addCase(fetchCounts.fulfilled, (state, action) => { state.countsLoading = false; state.counts = action.payload; })
      .addCase(fetchCounts.rejected, (state, action) => { state.countsLoading = false; state.countsError = action.payload; })

      // fetch all advocates
      .addCase(fetchAllAdvocates.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAllAdvocates.fulfilled, (state, action) => { state.loading = false; state.allAdvocates = action.payload; })
      .addCase(fetchAllAdvocates.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      // fetch
      .addCase(fetchPendingAdvocates.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchPendingAdvocates.fulfilled, (state, action) => { state.loading = false; state.pendingAdvocates = action.payload; })
      .addCase(fetchPendingAdvocates.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      // verify
      .addCase(verifyAdvocate.pending, (state, action) => { state.verifying = action.meta.arg; })
      .addCase(verifyAdvocate.fulfilled, (state, action) => {
        state.verifying = null;
        state.verifiedIds = [...state.verifiedIds, action.payload];
      })
      .addCase(verifyAdvocate.rejected, (state, action) => { state.verifying = null; state.error = action.payload; })

      // approve
      .addCase(approveAdvocate.pending, (state, action) => { state.approving = action.meta.arg; })
      .addCase(approveAdvocate.fulfilled, (state, action) => {
        state.approving = null;
        state.verifiedIds = state.verifiedIds.filter((id) => id !== action.payload);
        state.pendingAdvocates = state.pendingAdvocates.filter((a) => a._id !== action.payload);
      })
      .addCase(approveAdvocate.rejected, (state, action) => { state.approving = null; state.error = action.payload; });
  },
});

export const { clearAdminError } = adminSlice.actions;
export default adminSlice.reducer;
