import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginAdmin } from '../store/authSlice';
import { validateEmail } from '../utils/validators';

export default function AdminLogin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((s) => s.auth);

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [touched, setTouched] = useState({});

  const validate = (field, value) => {
    let err = '';
    if (field === 'email') err = validateEmail(value);
    if (field === 'password') err = !value ? 'Password is required' : '';
    setErrors((p) => ({ ...p, [field]: err }));
    return err;
  };

  const handleChange = (field, value) => {
    setForm((p) => ({ ...p, [field]: value }));
    if (touched[field]) validate(field, value);
  };

  const handleBlur = (field) => {
    setTouched((p) => ({ ...p, [field]: true }));
    validate(field, form[field]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const e1 = validate('email', form.email);
    const e2 = validate('password', form.password);
    setTouched({ email: true, password: true });
    if (e1 || e2) return;
    dispatch(loginAdmin({ email: form.email.trim().toLowerCase(), password: form.password,role:"admin" }));
  };

  const fieldClass = (field) =>
    `w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 transition
    ${errors[field] && touched[field]
      ? 'border-red-400 focus:ring-red-200 bg-red-50'
      : 'focus:ring-pink-200'
    }`;

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'linear-gradient(135deg, #D8DDE8 0%, #EDF0F7 50%, #D4D9E8 100%)' }}>
      <div className="p-8 rounded-2xl w-full max-w-md"
        style={{ background: '#F4F6FB', border: '1px solid #C8D0DF', boxShadow: '0 8px 32px rgba(45,58,82,0.12)' }}>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold"
            style={{ background: 'linear-gradient(135deg,#FF6187,#E8405F)' }}>⚙</div>
          <div>
            <h2 className="text-xl font-bold" style={{ color: '#1E2A3A' }}>Admin Portal</h2>
            <p className="text-xs" style={{ color: '#8A96A8' }}>Login with your admin credentials</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: '#1E2A3A' }}>
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              autoComplete="email"
              placeholder="admin@example.com"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              onBlur={() => handleBlur('email')}
              className={fieldClass('email')}
              style={{ background: '#EDF0F7', border: '1px solid #C8D0DF', color: '#1E2A3A' }}
            />
            {errors.email && touched.email && (
              <p className="text-red-500 text-xs mt-1">⚠ {errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: '#1E2A3A' }}>
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Your password"
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
                onBlur={() => handleBlur('password')}
                className={fieldClass('password')}
                style={{ background: '#EDF0F7', border: '1px solid #C8D0DF', color: '#1E2A3A' }}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs hover:opacity-80"
                style={{ color: '#8A96A8' }}
              >
                {showPass ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && touched.password && (
              <p className="text-red-500 text-xs mt-1">⚠ {errors.password}</p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full active:scale-95 text-white font-semibold py-2.5 rounded-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
            style={{ background: 'linear-gradient(135deg,#FF6187,#E8405F)' }}
          >
            {loading ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Logging in...
              </>
            ) : 'Login as Admin'}
          </button>

          <p className="text-center text-xs pt-1" style={{ color: '#8A96A8' }}>
            Back to{' '}
            <button type="button" onClick={() => navigate('/login')}
              className="font-medium hover:underline" style={{ color: '#FF6187' }}>
              Advocate Login
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
