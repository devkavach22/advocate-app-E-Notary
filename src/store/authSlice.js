import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

// ── OTP Flow ──────────────────────────────────────────────
export const sendEmailOtp = createAsyncThunk('auth/sendEmailOtp', async (email, { rejectWithValue }) => {
  try { return (await api.post('/send-otp', { email })).data; }
  catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed to send OTP.'); }
});

export const verifyEmailOtp = createAsyncThunk('auth/verifyEmailOtp', async ({ email, otp }, { rejectWithValue }) => {
  try { return (await api.post('/verify-otp', { email, otp })).data; }
  catch (err) { return rejectWithValue(err.response?.data?.message || 'Invalid or expired OTP.'); }
});

export const sendMobileOtp = createAsyncThunk('auth/sendMobileOtp', async (mobile, { rejectWithValue }) => {
  try { return (await api.post('/send-mobile-otp', { mobile })).data; }
  catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed to send mobile OTP.'); }
});

export const verifyMobileOtp = createAsyncThunk('auth/verifyMobileOtp', async ({ mobile, otp }, { rejectWithValue }) => {
  try { return (await api.post('/verify-mobile-otp', { mobile, otp })).data; }
  catch (err) { return rejectWithValue(err.response?.data?.message || 'Invalid or expired OTP.'); }
});

// ── Registration ──────────────────────────────────────────
export const registerAdvocate = createAsyncThunk('auth/registerAdvocate', async (formData, { rejectWithValue }) => {
  try {
    return (await api.post('/register', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Registration failed. Please try again.');
  }
});

// ── Login ─────────────────────────────────────────────────
export const loginAdvocate = createAsyncThunk('auth/loginAdvocate', async ({ email, password, role }, { rejectWithValue }) => {
  try {
    return (await api.post('/login', { email, password, role })).data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Invalid email or password.');
  }
});

// ── Admin Login ───────────────────────────────────────────
export const loginAdmin = createAsyncThunk('auth/loginAdmin', async ({ email, password, role }, { rejectWithValue }) => {
  try {
    return (await api.post('/login', { email, password, role })).data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Invalid admin credentials.');
  }
});

// ─────────────────────────────────────────────────────────
const saveToken = (token) => token && localStorage.setItem('advocate_token', token);
const clearToken = () => localStorage.removeItem('advocate_token');
const saveAdminToken = (token) => token && localStorage.setItem('admin_token', token);
const clearAdminToken = () => localStorage.removeItem('admin_token');

const savePracticeData = (practiceAreas, category) => {
  localStorage.setItem('advocate_practice_areas', JSON.stringify(practiceAreas || []));
  localStorage.setItem('advocate_category', JSON.stringify(category || []));
};
const clearPracticeData = () => {
  localStorage.removeItem('advocate_practice_areas');
  localStorage.removeItem('advocate_category');
};
const loadPracticeAreas = () => {
  try { return JSON.parse(localStorage.getItem('advocate_practice_areas')) || []; }
  catch { return []; }
};
const loadCategory = () => {
  try { return JSON.parse(localStorage.getItem('advocate_category')) || []; }
  catch { return []; }
};

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    otpStep: 1,
    email: '',
    mobile: '',
    user: null,
    token: localStorage.getItem('advocate_token') || null,
    adminToken: localStorage.getItem('admin_token') || null,
    adminUser: null,
    loading: false,
    error: null,
    toast: null,
    redirectTo: null,
    practiceAreas: loadPracticeAreas(),
    category: loadCategory(),
  },
  reducers: {
    setEmail: (state, action) => { state.email = action.payload; },
    setMobile: (state, action) => { state.mobile = action.payload; },
    clearError: (state) => { state.error = null; },
    clearToast: (state) => { state.toast = null; },
    clearRedirect: (state) => { state.redirectTo = null; },
    goToOtpStep: (state, action) => { state.otpStep = action.payload; state.error = null; },
    logout: (state) => {
      clearToken();
      clearPracticeData();
      Object.assign(state, {
        user: null, token: null, otpStep: 1,
        email: '', mobile: '', error: null, toast: null, redirectTo: null,
        practiceAreas: [], category: [],
      });
    },
    logoutAdmin: (state) => {
      clearAdminToken();
      Object.assign(state, {
        adminUser: null, adminToken: null, error: null, toast: null, redirectTo: '/admin/login',
      });
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => { state.loading = true; state.error = null; };
    const rejected = (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.toast = { message: action.payload, type: 'error' };
    };

    builder
      .addCase(sendEmailOtp.pending, pending)
      .addCase(sendEmailOtp.fulfilled, (state) => {
        state.loading = false; state.otpStep = 2;
        state.toast = { message: 'OTP sent to your email!', type: 'success' };
      })
      .addCase(sendEmailOtp.rejected, rejected)

      .addCase(verifyEmailOtp.pending, pending)
      .addCase(verifyEmailOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.mobile = action.payload.mobile || '';
        state.otpStep = 3;
        state.toast = { message: 'Email verified!', type: 'success' };
      })
      .addCase(verifyEmailOtp.rejected, rejected)

      .addCase(sendMobileOtp.pending, pending)
      .addCase(sendMobileOtp.fulfilled, (state) => {
        state.loading = false; state.otpStep = 4;
        state.toast = { message: 'OTP sent to your mobile!', type: 'success' };
      })
      .addCase(sendMobileOtp.rejected, rejected)

      .addCase(verifyMobileOtp.pending, pending)
      .addCase(verifyMobileOtp.fulfilled, (state) => {
        state.loading = false;
        state.otpStep = 1;
        state.redirectTo = '/register';
        state.toast = { message: 'Mobile verified! Complete your registration.', type: 'success' };
      })
      .addCase(verifyMobileOtp.rejected, rejected)

      .addCase(registerAdvocate.pending, pending)
      .addCase(registerAdvocate.fulfilled, (state) => {
        state.loading = false;
        state.redirectTo = '/login';
        state.toast = { message: 'Registration successful! Please login.', type: 'success' };
      })
      .addCase(registerAdvocate.rejected, rejected)

      .addCase(loginAdvocate.pending, pending)
      .addCase(loginAdvocate.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user || action.payload.advocate || action.payload;
        state.practiceAreas = action.payload.data?.practiceAreas || [];
        state.category = action.payload.data?.category || [];
        savePracticeData(state.practiceAreas, state.category);
        state.token = action.payload.token || null;
        saveToken(action.payload.token);
        state.redirectTo = '/dashboard';
        state.toast = { message: 'Welcome back!', type: 'success' };
      })
      .addCase(loginAdvocate.rejected, rejected)

      .addCase(loginAdmin.pending, pending)
      .addCase(loginAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.adminUser = action.payload.user || action.payload.admin || action.payload;
        state.adminToken = action.payload.token || null;
        saveAdminToken(action.payload.token);
        state.redirectTo = '/admin/dashboard';
        state.toast = { message: 'Welcome, Admin!', type: 'success' };
      })
      .addCase(loginAdmin.rejected, rejected);
  },
});

export const {
  setEmail, setMobile, clearError, clearToast, clearRedirect, goToOtpStep, logout, logoutAdmin,
} = authSlice.actions;

export default authSlice.reducer;
