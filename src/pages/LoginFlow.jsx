import { useSelector, useDispatch } from 'react-redux';
import { clearToast } from '../store/authSlice';
import StepEmailInput from '../components/StepEmailInput';
import StepEmailOtp from '../components/StepEmailOtp';
import StepMobileInput from '../components/StepMobileInput';
import StepMobileOtp from '../components/StepMobileOtp';

function OtpStepBar({ current }) {
  const steps = ['Email', 'Verify Email', 'Mobile', 'Verify Mobile'];
  return (
    <div className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-10 shadow-sm">
      <div className="max-w-lg mx-auto flex items-center px-4 py-3 gap-1">
        {steps.map((label, i) => {
          const stepNum = i + 1;
          const done = current > stepNum;
          const active = current === stepNum;
          const isLast = i === steps.length - 1;
          return (
            <div key={label} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all
                  ${done ? 'bg-green-500 text-white' : active ? 'bg-blue-600 text-white ring-4 ring-blue-100' : 'bg-gray-100 text-gray-400'}`}>
                  {done ? '✓' : stepNum}
                </div>
                <span className={`text-xs mt-0.5 hidden sm:block font-medium
                  ${active ? 'text-blue-600' : done ? 'text-green-600' : 'text-gray-400'}`}>
                  {label}
                </span>
              </div>
              {!isLast && (
                <div className={`h-0.5 flex-1 mx-1 rounded transition-all ${done ? 'bg-green-400' : 'bg-gray-200'}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function LoginFlow() {
  const { otpStep } = useSelector((s) => s.auth);

  return (
    <>
      <OtpStepBar current={otpStep} />
      <div className="pt-16">
        {otpStep === 1 && <StepEmailInput />}
        {otpStep === 2 && <StepEmailOtp />}
        {otpStep === 3 && <StepMobileInput />}
        {otpStep === 4 && <StepMobileOtp />}
      </div>
    </>
  );
}
