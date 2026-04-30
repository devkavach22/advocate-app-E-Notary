import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { sendEmailOtp, setEmail } from '../store/authSlice';
import { validateEmail } from '../utils/validators';

export default function StepEmailInput() {
  const dispatch = useDispatch();
  const { loading } = useSelector((s) => s.auth);
  const [emailVal, setEmailVal] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [touched, setTouched] = useState(false);

  const validate = (val) => {
    const err = validateEmail(val);
    setFieldError(err);
    return err;
  };

  const handleChange = (e) => {
    const val = e.target.value;
    setEmailVal(val);
    if (touched) validate(val);
  };

  const handleBlur = () => {
    setTouched(true);
    validate(emailVal);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (validate(emailVal)) return;
    dispatch(setEmail(emailVal.trim().toLowerCase()));
    dispatch(sendEmailOtp(emailVal.trim().toLowerCase()));
  };

  const isValid = !validateEmail(emailVal);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Advocate Login</h2>
            <p className="text-gray-400 text-xs">Secure login portal</p>
          </div>
        </div>

        <p className="text-gray-500 mb-6 text-sm">Enter your registered email address to receive a one-time password.</p>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Email Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="email"
                value={emailVal}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="you@example.com"
                autoComplete="email"
                className={`w-full border rounded-lg px-4 py-2.5 text-sm pr-10 focus:outline-none focus:ring-2 transition
                  ${fieldError && touched
                    ? 'border-red-400 focus:ring-red-300 bg-red-50'
                    : isValid && touched
                    ? 'border-green-400 focus:ring-green-300 bg-green-50'
                    : 'border-gray-300 focus:ring-blue-300'}`}
              />
              {/* inline status icon */}
              {touched && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm">
                  {fieldError ? '✕' : isValid ? <span className="text-green-500">✓</span> : null}
                </span>
              )}
            </div>
            {fieldError && touched && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <span>⚠</span> {fieldError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-semibold py-2.5 rounded-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Sending OTP...
              </>
            ) : 'Send OTP'}
          </button>
        </form>
      </div>
    </div>
  );
}
