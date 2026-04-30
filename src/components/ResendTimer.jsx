import { useState, useEffect, useCallback } from 'react';

export default function ResendTimer({ onResend, loading }) {
  const [seconds, setSeconds] = useState(30);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setInterval(() => setSeconds((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [seconds]);

  const handleResend = useCallback(() => {
    setSeconds(30);
    onResend();
  }, [onResend]);

  return (
    <div className="text-center text-sm text-gray-500">
      {seconds > 0 ? (
        <span>Resend OTP in <span className="font-semibold text-blue-600">{seconds}s</span></span>
      ) : (
        <button
          type="button"
          onClick={handleResend}
          disabled={loading}
          className="text-blue-600 font-semibold hover:underline disabled:opacity-50"
        >
          Resend OTP
        </button>
      )}
    </div>
  );
}
