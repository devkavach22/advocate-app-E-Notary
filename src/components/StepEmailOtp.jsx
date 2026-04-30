import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { verifyEmailOtp, sendEmailOtp, goToOtpStep } from '../store/authSlice';
import { validateOtp } from '../utils/validators';
import OtpInput from './OtpInput';
import ResendTimer from './ResendTimer';

export default function StepEmailOtp() {
  const dispatch = useDispatch();
  const { loading, email } = useSelector((s) => s.auth);
  const [otp, setOtp] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleOtpChange = (val) => {
    setOtp(val);
    if (submitted) setFieldError(validateOtp(val));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    const err = validateOtp(otp);
    if (err) { setFieldError(err); return; }
    dispatch(verifyEmailOtp({ email, otp }));
  };

  const handleResend = () => {
    setOtp('');
    setFieldError('');
    setSubmitted(false);
    dispatch(sendEmailOtp(email));
  };

  // mask email for display: ab***@gmail.com
  const maskedEmail = email.replace(/(.{2})(.*)(@.*)/, (_, a, b, c) => a + '*'.repeat(b.length) + c);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Verify Email OTP</h2>
            <p className="text-gray-400 text-xs">Step 2 of 4</p>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">OTP sent to</p>
            <p className="text-sm font-semibold text-gray-700">{maskedEmail}</p>
          </div>
          <button
            onClick={() => dispatch(goToOtpStep(1))}
            className="text-blue-600 text-xs font-medium hover:underline"
          >
            Change
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Enter 6-digit OTP <span className="text-red-500">*</span>
            </label>
            <OtpInput value={otp} onChange={handleOtpChange} error={fieldError} />
          </div>

          <button
            type="submit"
            disabled={loading || otp.length < 6}
            className="w-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-semibold py-2.5 rounded-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Verifying...
              </>
            ) : 'Verify OTP'}
          </button>

          <ResendTimer onResend={handleResend} loading={loading} />
        </form>
      </div>
    </div>
  );
}
