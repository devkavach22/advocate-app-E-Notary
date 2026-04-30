import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { verifyMobileOtp, sendMobileOtp, goToOtpStep } from '../store/authSlice';
import { validateOtp } from '../utils/validators';
import OtpInput from './OtpInput';
import ResendTimer from './ResendTimer';

export default function StepMobileOtp() {
  const dispatch = useDispatch();
  const { loading, mobile } = useSelector((s) => s.auth);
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
    dispatch(verifyMobileOtp({ mobile, otp }));
  };

  const handleResend = () => {
    setOtp('');
    setFieldError('');
    setSubmitted(false);
    dispatch(sendMobileOtp(mobile));
  };

  // mask mobile: 98*****210
  const maskedMobile = mobile.replace(/(\d{2})\d{5}(\d{3})/, '$1*****$2');

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Verify Mobile OTP</h2>
            <p className="text-gray-400 text-xs">Step 4 of 4 — Final step</p>
          </div>
        </div>

        <div className="bg-purple-50 border border-purple-100 rounded-lg px-4 py-3 mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">OTP sent to</p>
            <p className="text-sm font-semibold text-gray-700">+91 {maskedMobile}</p>
          </div>
          <button
            onClick={() => dispatch(goToOtpStep(3))}
            className="text-purple-600 text-xs font-medium hover:underline"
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
            className="w-full bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-semibold py-2.5 rounded-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Verifying...
              </>
            ) : 'Verify & Login'}
          </button>

          <ResendTimer onResend={handleResend} loading={loading} />
        </form>
      </div>
    </div>
  );
}
