import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { sendMobileOtp, setMobile } from '../store/authSlice';
import { validateMobile } from '../utils/validators';

export default function StepMobileInput() {
  const dispatch = useDispatch();
  const { loading, mobile: savedMobile } = useSelector((s) => s.auth);
  const [mobileVal, setMobileVal] = useState(savedMobile || '');
  const [fieldError, setFieldError] = useState('');
  const [touched, setTouched] = useState(false);

  const validate = (val) => {
    const err = validateMobile(val);
    setFieldError(err);
    return err;
  };

  const handleChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 10);
    setMobileVal(val);
    if (touched) validate(val);
  };

  const handleBlur = () => {
    setTouched(true);
    validate(mobileVal);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (validate(mobileVal)) return;
    dispatch(setMobile(mobileVal));
    dispatch(sendMobileOtp(mobileVal));
  };

  const isValid = !validateMobile(mobileVal);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Verify Mobile</h2>
            <p className="text-gray-400 text-xs">Step 3 of 4</p>
          </div>
        </div>

        <p className="text-gray-500 mb-6 text-sm">Enter your registered mobile number to receive an OTP.</p>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Mobile Number <span className="text-red-500">*</span>
            </label>
            <div className="relative flex">
              {/* Country code prefix */}
              <span className="inline-flex items-center px-3 border border-r-0 border-gray-300 rounded-l-lg bg-gray-50 text-gray-500 text-sm select-none">
                +91
              </span>
              <input
                type="tel"
                value={mobileVal}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="9876543210"
                maxLength={10}
                autoComplete="tel"
                className={`flex-1 border rounded-r-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 transition
                  ${fieldError && touched
                    ? 'border-red-400 focus:ring-red-300 bg-red-50'
                    : isValid && touched
                    ? 'border-green-400 focus:ring-green-300 bg-green-50'
                    : 'border-gray-300 focus:ring-blue-300'}`}
              />
            </div>
            {/* character count */}
            <div className="flex justify-between mt-1">
              {fieldError && touched ? (
                <p className="text-red-500 text-xs flex items-center gap-1"><span>⚠</span> {fieldError}</p>
              ) : (
                <span />
              )}
              <span className={`text-xs ml-auto ${mobileVal.length === 10 ? 'text-green-500' : 'text-gray-400'}`}>
                {mobileVal.length}/10
              </span>
            </div>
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
