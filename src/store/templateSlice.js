import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

// ── API Thunks ────────────────────────────────────────────

export const createTemplate = createAsyncThunk(
  'template/create',
  async (payload, { rejectWithValue }) => {
    try {
      return (await api.post('/create/template', payload)).data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create template.');
    }
  }
);

export const fetchFilledTemplates = createAsyncThunk(
  'template/fetchFilled',
  async (_, { rejectWithValue }) => {
    try {
      return (await api.get('/userfilled-templates')).data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch submissions.');
    }
  }
);

export const fetchAdvocateDashboard = createAsyncThunk(
  'template/fetchAdvocateDashboard',
  async (_, { rejectWithValue }) => {
    try {
      return (await api.get('/advocate/dashboard')).data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch dashboard.');
    }
  }
);

export const fetchAdvocateDetails = createAsyncThunk(
  'template/fetchAdvocateDetails',
  async (_, { rejectWithValue }) => {
    try {
      return (await api.get('/advocate/me')).data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch advocate details.');
    }
  }
);

export const fetchTemplates = createAsyncThunk(
  'template/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return (await api.get('/templates')).data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch templates.');
    }
  }
);

export const editTemplate = createAsyncThunk(
  'template/edit',
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      return (await api.put(`/template/${id}`, payload)).data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update template.');
    }
  }
);

export const acceptSubmission = createAsyncThunk(
  'template/acceptSubmission',
  async (submissionId, { rejectWithValue }) => {
    try {
      return (await api.patch(`/submissions/${submissionId}/accept`)).data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to accept submission.');
    }
  }
);

export const rejectSubmission = createAsyncThunk(
  'template/rejectSubmission',
  async ({ submissionId, reason }, { rejectWithValue }) => {
    try {
      return (await api.put(`/submissions/${submissionId}/reject`, { reason })).data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to reject submission.');
    }
  }
);

export const updateProfile = createAsyncThunk(
  'template/updateProfile',
  async (payload, { rejectWithValue }) => {
    try {
      return (await api.put('/advocate/profile/edit', payload)).data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update profile.');
    }
  }
);

export const profileSendEmailOtp = createAsyncThunk(
  'template/profileSendEmailOtp',
  async (email, { rejectWithValue }) => {
    try { return (await api.post('/send-otp', { email })).data; }
    catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed to send OTP.'); }
  }
);

export const profileVerifyEmailOtp = createAsyncThunk(
  'template/profileVerifyEmailOtp',
  async ({ email, otp }, { rejectWithValue }) => {
    try { return (await api.post('/verify-otp', { email, otp })).data; }
    catch (err) { return rejectWithValue(err.response?.data?.message || 'Invalid or expired OTP.'); }
  }
);

export const profileSendMobileOtp = createAsyncThunk(
  'template/profileSendMobileOtp',
  async (mobile, { rejectWithValue }) => {
    try { return (await api.post('/send-mobile-otp', { mobile })).data; }
    catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed to send OTP.'); }
  }
);

export const profileVerifyMobileOtp = createAsyncThunk(
  'template/profileVerifyMobileOtp',
  async ({ mobile, otp }, { rejectWithValue }) => {
    try { return (await api.post('/verify-mobile-otp', { mobile, otp })).data; }
    catch (err) { return rejectWithValue(err.response?.data?.message || 'Invalid or expired OTP.'); }
  }
);

export const removeTemplate = createAsyncThunk(
  'template/remove',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/template/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete template.');
    }
  }
);

// ── Slice ─────────────────────────────────────────────────

const templateSlice = createSlice({
  name: 'template',
  initialState: {
    list:            [],
    filledTemplates: [],
    loading:         false,
    saving:          false,
    error:           null,
    toast:           null,
    details:         null,
    dashboard:       null,
  },
  reducers: {
    clearTemplateToast: (state) => { state.toast = null; },
    clearTemplateError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    const pending  = (key) => (state) => { state[key] = true; state.error = null; };
    const rejected = (key) => (state, action) => {
      state[key] = false;
      state.error = action.payload;
      state.toast = { message: action.payload, type: 'error' };
    };

    builder
      // fetch all
      .addCase(fetchTemplates.pending,   pending('loading'))
      .addCase(fetchTemplates.fulfilled, (state, action) => {
        state.loading = false;
        const data = action.payload;
        state.list = Array.isArray(data)
          ? data
          : Array.isArray(data?.templates) ? data.templates
          : Array.isArray(data?.data)      ? data.data
          : [];
      })
      .addCase(fetchTemplates.rejected,  rejected('loading'))

      // create
      .addCase(createTemplate.pending,   pending('saving'))
      .addCase(createTemplate.fulfilled, (state, action) => {
        state.saving = false;
        const t = action.payload?.template || action.payload;
        if (t) state.list.unshift(t);
        state.toast = { message: 'Template created successfully!', type: 'success' };
      })
      .addCase(createTemplate.rejected,  rejected('saving'))

      // edit
      .addCase(editTemplate.pending,   pending('saving'))
      .addCase(editTemplate.fulfilled, (state, action) => {
        state.saving = false;
        const updated = action.payload?.template || action.payload;
        if (updated) {
          const idx = state.list.findIndex((t) => t._id === updated._id || t.id === updated.id);
          if (idx !== -1) state.list[idx] = updated;
        }
        state.toast = { message: 'Template updated successfully!', type: 'success' };
      })
      .addCase(editTemplate.rejected,  rejected('saving'))

      // remove
      .addCase(removeTemplate.pending,   pending('saving'))
      .addCase(removeTemplate.fulfilled, (state, action) => {
        state.saving = false;
        state.list   = state.list.filter((t) => (t._id || t.id) !== action.payload);
        state.toast  = { message: 'Template deleted.', type: 'success' };
      })
      .addCase(removeTemplate.rejected,  rejected('saving'));

      builder
    .addCase(fetchAdvocateDetails.pending, (state) => {
      state.loading = true;
    })
    .addCase(fetchAdvocateDetails.fulfilled, (state, action) => {
      state.loading = false;
      state.details = action.payload.data;
    })
    .addCase(fetchAdvocateDetails.rejected, (state) => {
      state.loading = false;
    });

    builder
    .addCase(fetchAdvocateDashboard.pending, (state) => { state.loading = true; })
    .addCase(fetchAdvocateDashboard.fulfilled, (state, action) => {
      state.loading  = false;
      state.dashboard = action.payload.data;
    })
    .addCase(fetchAdvocateDashboard.rejected, (state) => { state.loading = false; });

    builder
    .addCase(fetchFilledTemplates.pending, (state) => { state.loading = true; })
    .addCase(fetchFilledTemplates.fulfilled, (state, action) => {
      state.loading = false;
      const d = action.payload;
      state.filledTemplates = Array.isArray(d?.data) ? d.data : Array.isArray(d) ? d : [];
    })
    .addCase(fetchFilledTemplates.rejected, (state) => { state.loading = false; });

    builder
    .addCase(acceptSubmission.fulfilled, (state, action) => {
      const id = action.meta.arg;
      state.filledTemplates = state.filledTemplates.map((s) =>
        s._id === id ? { ...s, status: 'accepted' } : s
      );
      state.toast = { message: 'Submission accepted.', type: 'success' };
    })
    .addCase(acceptSubmission.rejected, (state, action) => {
      state.toast = { message: action.payload, type: 'error' };
    })
    .addCase(rejectSubmission.fulfilled, (state, action) => {
      const id = action.meta.arg.submissionId;
      state.filledTemplates = state.filledTemplates.map((s) =>
        s._id === id ? { ...s, status: 'rejected' } : s
      );
      state.toast = { message: 'Submission rejected.', type: 'success' };
    })
    .addCase(rejectSubmission.rejected, (state, action) => {
      state.toast = { message: action.payload, type: 'error' };
    });

    // profile update
    builder
    .addCase(updateProfile.pending, (state) => { state.saving = true; state.error = null; })
    .addCase(updateProfile.fulfilled, (state, action) => {
      state.saving = false;
      if (action.payload?.data) state.details = action.payload.data;
      state.toast = { message: 'Profile updated successfully!', type: 'success' };
    })
    .addCase(updateProfile.rejected, (state, action) => {
      state.saving = false;
      state.toast = { message: action.payload, type: 'error' };
    });

    // profile OTP thunks
    const otpPending = (state) => { state.saving = true; state.error = null; };
    const otpRejected = (state, action) => { state.saving = false; state.toast = { message: action.payload, type: 'error' }; };
    builder
    .addCase(profileSendEmailOtp.pending, otpPending)
    .addCase(profileSendEmailOtp.fulfilled, (state) => { state.saving = false; state.toast = { message: 'OTP sent to email!', type: 'success' }; })
    .addCase(profileSendEmailOtp.rejected, otpRejected)
    .addCase(profileVerifyEmailOtp.pending, otpPending)
    .addCase(profileVerifyEmailOtp.fulfilled, (state) => { state.saving = false; state.toast = { message: 'Email verified!', type: 'success' }; })
    .addCase(profileVerifyEmailOtp.rejected, otpRejected)
    .addCase(profileSendMobileOtp.pending, otpPending)
    .addCase(profileSendMobileOtp.fulfilled, (state) => { state.saving = false; state.toast = { message: 'OTP sent to mobile!', type: 'success' }; })
    .addCase(profileSendMobileOtp.rejected, otpRejected)
    .addCase(profileVerifyMobileOtp.pending, otpPending)
    .addCase(profileVerifyMobileOtp.fulfilled, (state) => { state.saving = false; state.toast = { message: 'Mobile verified!', type: 'success' }; })
    .addCase(profileVerifyMobileOtp.rejected, otpRejected);
  },
});

export const { clearTemplateToast, clearTemplateError } = templateSlice.actions;
export default templateSlice.reducer;
