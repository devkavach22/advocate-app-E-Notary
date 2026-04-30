import { useRef, useEffect } from 'react';

// 6-box OTP input component
export default function OtpInput({ value, onChange, error }) {
  const inputs = useRef([]);

  const handleChange = (e, idx) => {
    const val = e.target.value.replace(/\D/g, '');
    if (!val) return;
    const chars = value.split('');
    chars[idx] = val[val.length - 1]; // take last digit if pasted multiple
    const next = chars.join('').slice(0, 6);
    onChange(next);
    // move focus forward
    if (val && idx < 5) inputs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace') {
      const chars = value.split('');
      if (chars[idx]) {
        chars[idx] = '';
        onChange(chars.join(''));
      } else if (idx > 0) {
        inputs.current[idx - 1]?.focus();
        const c = value.split('');
        c[idx - 1] = '';
        onChange(c.join(''));
      }
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    onChange(pasted.padEnd(6, '').slice(0, 6).replace(/ /g, ''));
    // actually just set what we got
    onChange(pasted);
    inputs.current[Math.min(pasted.length, 5)]?.focus();
  };

  // auto-focus first box on mount
  useEffect(() => { inputs.current[0]?.focus(); }, []);

  return (
    <div>
      <div className="flex gap-2 justify-between">
        {Array.from({ length: 6 }).map((_, i) => (
          <input
            key={i}
            ref={(el) => (inputs.current[i] = el)}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={value[i] || ''}
            onChange={(e) => handleChange(e, i)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            onPaste={handlePaste}
            className={`w-11 h-12 text-center text-lg font-bold border-2 rounded-lg focus:outline-none transition
              ${error ? 'border-red-400 bg-red-50' : value[i] ? 'border-blue-500 bg-blue-50' : 'border-gray-300 focus:border-blue-500'}`}
          />
        ))}
      </div>
      {error && <p className="text-red-500 text-xs mt-1.5">{error}</p>}
    </div>
  );
}
