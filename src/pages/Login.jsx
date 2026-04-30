import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginAdvocate } from '../store/authSlice';
import { validateEmail } from '../utils/validators';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, email: prefillEmail } = useSelector((s) => s.auth);

  const [form, setForm] = useState({ email: prefillEmail || '', password: '' });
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
    dispatch(loginAdvocate({ email: form.email.trim().toLowerCase(), password: form.password,role:"advocate" }));
  };

  const fieldClass = (field) =>
    `w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 transition
    ${errors[field] && touched[field] ? 'border-red-400 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-200'}`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold">A</div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Welcome Back</h2>
            <p className="text-gray-400 text-xs">Login to your advocate account</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              onBlur={() => handleBlur('email')}
              className={fieldClass('email')}
            />
            {errors.email && touched.email && (
              <p className="text-red-500 text-xs mt-1">⚠ {errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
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
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs hover:text-gray-600"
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
            className="w-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-semibold py-2.5 rounded-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Logging in...
              </>
            ) : 'Login'}
          </button>

          <p className="text-center text-xs text-gray-400 pt-1">
            New advocate?{' '}
            <button type="button" onClick={() => navigate('/verify')}
              className="text-blue-600 font-medium hover:underline">
              Register here
            </button>
          </p>

          <div className="relative my-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-xs text-gray-400">
              <span className="bg-white px-2">or</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/admin/login')}
            className="w-full border border-gray-300 hover:border-gray-400 hover:bg-gray-50 active:scale-95 text-gray-700 font-semibold py-2.5 rounded-lg transition-all flex items-center justify-center gap-2"
          >
            <span className="w-5 h-5 bg-gray-800 rounded text-white text-xs flex items-center justify-center font-bold">⚙</span>
            Admin Login
          </button>
        </form>
      </div>
    </div>
  );
}
