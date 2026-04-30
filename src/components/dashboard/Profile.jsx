import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import FormInput from '../form/FormInput';
import FormSelect from '../form/FormSelect';
import OtpInput from '../OtpInput';
import ResendTimer from '../ResendTimer';
import {
  updateProfile,
  profileSendEmailOtp, profileVerifyEmailOtp,
  profileSendMobileOtp, profileVerifyMobileOtp,
} from '../../store/templateSlice';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir', 'Ladakh',
];

function SectionCard({ title, children }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div className="mb-4 pb-2 border-b border-slate-100">
        <h3 className="text-base font-semibold text-slate-800">{title}</h3>
      </div>
      {children}
    </div>
  );
}

// Inline OTP verify block shown below a field
// steps: idle → sent → verified
function InlineOtpVerify({ label, value, otpStep, otp, otpErr, saving, onSendOtp, onOtpChange, onVerify, onResend }) {
  if (otpStep === 'verified') {
    return (
      <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
        {label} verified
      </p>
    );
  }

  return (
    <div className="mt-2 space-y-2">
      {otpStep === 'idle' && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-amber-600">⚠ Changed — verify to update</span>
          <button type="button" onClick={onSendOtp} disabled={saving}
            className="text-xs px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-medium transition disabled:opacity-60">
            {saving ? 'Sending...' : 'Send OTP'}
          </button>
        </div>
      )}
      {otpStep === 'sent' && (
        <div className="space-y-2">
          <p className="text-xs text-slate-500">OTP sent to <span className="font-medium">{value}</span></p>
          <OtpInput value={otp} onChange={onOtpChange} error={otpErr} />
          <div className="flex items-center gap-3">
            <button type="button" onClick={onVerify} disabled={saving || otp.length < 6}
              className="text-xs px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-medium transition disabled:opacity-60 flex items-center gap-1.5">
              {saving && <svg className="animate-spin w-3 h-3" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>}
              {saving ? 'Verifying...' : 'Verify OTP'}
            </button>
            <ResendTimer onResend={onResend} loading={saving} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function Profile() {
  const dispatch = useDispatch();
  const { user, email: authEmail, mobile: authMobile } = useSelector((s) => s.auth);
  const { details, saving } = useSelector((s) => s.template);

  const src = details || user || {};

  const [form, setForm] = useState({
    email:         src.email || authEmail || '',
    mobile:        src.mobile || authMobile || '',
    officeAddress: src.officeAddress || '',
    city:          src.city || '',
    state:         src.state || '',
    pincode:       src.pincode || '',
  });

  const [verifiedEmail,  setVerifiedEmail]  = useState(src.email  || authEmail  || '');
  const [verifiedMobile, setVerifiedMobile] = useState(src.mobile || authMobile || '');

  // Sync form when details load from API (e.g. after refresh)
  useEffect(() => {
    if (!details) return;
    setForm({
      email:         details.email         || authEmail  || '',
      mobile:        details.mobile        || authMobile || '',
      officeAddress: details.officeAddress || '',
      city:          details.city          || '',
      state:         details.state         || '',
      pincode:       details.pincode       || '',
    });
    setVerifiedEmail(details.email   || authEmail  || '');
    setVerifiedMobile(details.mobile || authMobile || '');
  }, [details]);

  // Per-field OTP state
  const [emailOtpStep, setEmailOtpStep]   = useState('idle'); // idle | sent | verified
  const [emailOtp,     setEmailOtp]       = useState('');
  const [emailOtpErr,  setEmailOtpErr]    = useState('');

  const [mobileOtpStep, setMobileOtpStep] = useState('idle');
  const [mobileOtp,     setMobileOtp]     = useState('');
  const [mobileOtpErr,  setMobileOtpErr]  = useState('');

  const set = (k, v) => {
    setForm((p) => ({ ...p, [k]: v }));
    // reset OTP state when user edits the field again
    if (k === 'email')  { setEmailOtpStep('idle');  setEmailOtp('');  setEmailOtpErr(''); }
    if (k === 'mobile') { setMobileOtpStep('idle'); setMobileOtp(''); setMobileOtpErr(''); }
  };

  const emailChanged  = form.email  !== verifiedEmail;
  const mobileChanged = form.mobile !== verifiedMobile;

  // ── Email OTP ──
  const handleSendEmailOtp = async () => {
    const res = await dispatch(profileSendEmailOtp(form.email));
    if (!res.error) setEmailOtpStep('sent');
  };
  const handleVerifyEmailOtp = async () => {
    const res = await dispatch(profileVerifyEmailOtp({ email: form.email, otp: emailOtp }));
    if (!res.error) { setEmailOtpStep('verified'); setVerifiedEmail(form.email); }
    else setEmailOtpErr('Invalid or expired OTP');
  };
  const handleResendEmailOtp = () => { setEmailOtp(''); setEmailOtpErr(''); dispatch(profileSendEmailOtp(form.email)); };

  // ── Mobile OTP ──
  const handleSendMobileOtp = async () => {
    const res = await dispatch(profileSendMobileOtp(form.mobile));
    if (!res.error) setMobileOtpStep('sent');
  };
  const handleVerifyMobileOtp = async () => {
    const res = await dispatch(profileVerifyMobileOtp({ mobile: form.mobile, otp: mobileOtp }));
    if (!res.error) { setMobileOtpStep('verified'); setVerifiedMobile(form.mobile); }
    else setMobileOtpErr('Invalid or expired OTP');
  };
  const handleResendMobileOtp = () => { setMobileOtp(''); setMobileOtpErr(''); dispatch(profileSendMobileOtp(form.mobile)); };

  // ── Save ──
  // Block save if changed but not yet verified
  const canSave = (!emailChanged || emailOtpStep === 'verified') &&
                  (!mobileChanged || mobileOtpStep === 'verified');

  const handleSave = () => {
    // Build payload — only include verified new values
    const payload = {
      officeAddress: form.officeAddress,
      city:          form.city,
      state:         form.state,
      pincode:       form.pincode,
      email:         emailOtpStep === 'verified' ? form.email  : verifiedEmail,
      mobile:        mobileOtpStep === 'verified' ? form.mobile : verifiedMobile,
    };
    dispatch(updateProfile(payload));
  };

  const name     = src.fullName || authEmail || 'Advocate';
  const initials = name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="w-full space-y-4">

      {/* Avatar card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800" />
        <div className="h-1 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400" />
        <div className="px-6 pb-5">
          <div className="flex items-end gap-4  mb-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 border-4 border-white shadow-lg flex items-center justify-center text-white text-lg font-bold shrink-0">
              {initials}
            </div>
            <div className="pb-1">
              <p className="text-slate-800 font-bold text-base">{name}</p>
              <p className="text-slate-400 text-xs">{verifiedEmail}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Contact */}
      <SectionCard title="Contact Information">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Email */}
          <div>
            <FormInput label="Email" name="email" type="email" placeholder="you@example.com"
              value={form.email} onChange={(e) => set('email', e.target.value)} />
            {emailChanged && (
              <InlineOtpVerify
                label="Email"
                value={form.email}
                otpStep={emailOtpStep}
                otp={emailOtp}
                otpErr={emailOtpErr}
                saving={saving}
                onSendOtp={handleSendEmailOtp}
                onOtpChange={(v) => { setEmailOtp(v); setEmailOtpErr(''); }}
                onVerify={handleVerifyEmailOtp}
                onResend={handleResendEmailOtp}
              />
            )}
          </div>

          {/* Mobile */}
          <div>
            <FormInput label="Mobile" name="mobile" placeholder="9876543210" maxLength={10}
              value={form.mobile} onChange={(e) => set('mobile', e.target.value.replace(/\D/g, '').slice(0, 10))} />
            {mobileChanged && (
              <InlineOtpVerify
                label="Mobile"
                value={`+91 ${form.mobile}`}
                otpStep={mobileOtpStep}
                otp={mobileOtp}
                otpErr={mobileOtpErr}
                saving={saving}
                onSendOtp={handleSendMobileOtp}
                onOtpChange={(v) => { setMobileOtp(v); setMobileOtpErr(''); }}
                onVerify={handleVerifyMobileOtp}
                onResend={handleResendMobileOtp}
              />
            )}
          </div>
        </div>
      </SectionCard>

      {/* Address */}
      <SectionCard title="Address">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <FormInput label="Office Address" name="officeAddress" placeholder="123 Legal Street, Near Court"
              value={form.officeAddress} onChange={(e) => set('officeAddress', e.target.value)} />
          </div>
          <FormInput label="City" name="city" placeholder="Ahmedabad"
            value={form.city} onChange={(e) => set('city', e.target.value)} />
          <FormSelect label="State" name="state"
            value={form.state} onChange={(e) => set('state', e.target.value)}
            options={INDIAN_STATES} placeholder="Select state" />
          <FormInput label="Pincode" name="pincode" placeholder="380001" maxLength={6}
            value={form.pincode} onChange={(e) => set('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))} />
        </div>
      </SectionCard>

      {/* Save */}
      <div className="flex items-center gap-3 pb-4">
        <button onClick={handleSave} disabled={saving || !canSave}
          className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold rounded-xl
            transition active:scale-95 disabled:opacity-60 flex items-center gap-2">
          {saving && (
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
          )}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
        {!canSave && (
          <p className="text-xs text-amber-600">Verify changed fields before saving</p>
        )}
      </div>
    </div>
  );
}
