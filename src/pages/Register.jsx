import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { registerAdvocate } from '../store/authSlice';
import { fetchPracticeAreas } from '../store/practiceAreaSlice';

import FormInput from '../components/form/FormInput';
import FormSelect from '../components/form/FormSelect';
import FormFile from '../components/form/FormFile';
import FormSection from '../components/form/FormSection';
import FormDayPicker from '../components/form/FormDayPicker';
import Field from '../components/form/Field';
import PhotoCapture from '../components/form/PhotoCapture';

import { validateRegisterForm, isFormValid } from '../validation/registerSchema';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir', 'Ladakh',
];

const INITIAL_FORM = (email, mobile) => ({
  email, fullName: '', mobile, password: '', confirmPassword: '',
  dateOfBirth: '', gender: '', aadhaarNumber: '', panNumber: '',
  address: '', city: '', state: '', pincode: '',
  barCouncilNumber: '', barCouncilState: '', yearOfEnrollment: '', officeAddress: '',
  accountHolderName: '', bankName: '', accountNumber: '', ifscCode: '',
  availableDays: [], availableFrom: '09:00', availableTo: '17:00',
  perDocumentFee: '', upild: '',
  practiceAreas: [],
  practiceAreaGroup: '',
});

const INITIAL_FILES = {
  aadhaarFront: null, aadhaarBack: null, panCard: null, barCouncilCertificate: null,
  profilePicAdvocate: null,
};

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, email, mobile } = useSelector((s) => s.auth);
  const { list: practiceAreas, loading: paLoading } = useSelector((s) => s.practiceArea);

  useEffect(() => { dispatch(fetchPracticeAreas()); }, [dispatch]);

  const [form, setForm] = useState(() => INITIAL_FORM(email, mobile));
  const [files, setFiles] = useState(INITIAL_FILES);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const set = (field, value) => {
    setForm((p) => ({ ...p, [field]: value }));
    if (submitted) {
      const next = { ...form, [field]: value };
      const errs = validateRegisterForm(next, files);
      setErrors((p) => ({ ...p, [field]: errs[field] }));
    }
  };

  const setFile = (field, file) => {
    setFiles((p) => ({ ...p, [field]: file }));
    if (submitted) {
      const nextFiles = { ...files, [field]: file };
      const errs = validateRegisterForm(form, nextFiles);
      setErrors((p) => ({ ...p, [field]: errs[field] }));
    }
  };

  const e = (field) => submitted ? errors[field] : '';

  const handleSubmit = (ev) => {
    ev.preventDefault();
    setSubmitted(true);
    const errs = validateRegisterForm(form, files);
    setErrors(errs);
    if (!isFormValid(errs)) {
      setTimeout(() => document.querySelector('.border-red-400')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
      return;
    }

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (k === 'practiceAreas')      fd.append('categories', JSON.stringify(v));
      else if (k === 'practiceAreaGroup') fd.append('practiceAreas', JSON.stringify([v]));
      else if (k === 'availableDays') fd.append(k, JSON.stringify(v));
      else                            fd.append(k, v);
    });
    Object.entries(files).forEach(([k, v]) => { if (v) fd.append(k, v); });
    dispatch(registerAdvocate(fd));
  };

  // Areas for the selected group
  const groupAreas = (practiceAreas.find((g) => g.group === form.practiceAreaGroup)?.areas || [])
    .filter((a) => !form.practiceAreas.includes(a));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">A</div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Advocate Registration</h1>
              <p className="text-xs text-gray-400">Fill all details to complete your profile</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">

          {/* Personal Info */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <FormSection title="Personal Information" subtitle="Basic details about you" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput label="Full Name" name="fullName" required placeholder="Enter Your Name"
                value={form.fullName} onChange={(ev) => set('fullName', ev.target.value)} error={e('fullName')} />

              <FormInput label="Email Address" name="email" type="email" required placeholder="you@example.com"
                value={form.email} onChange={(ev) => set('email', ev.target.value)} error={e('email')} />

              {/* Mobile with +91 prefix */}
              <Field label="Mobile Number" error={e('mobile')} required>
                <div className="flex">
                  <span className="inline-flex items-center px-3 border border-r-0 border-gray-300 rounded-l-lg bg-gray-50 text-gray-500 text-sm">+91</span>
                  <input
                    className={`flex-1 border rounded-r-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 transition
                      ${e('mobile') ? 'border-red-400 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-200'}`}
                    placeholder="9876543210" maxLength={10} value={form.mobile}
                    onChange={(ev) => set('mobile', ev.target.value.replace(/\D/g, '').slice(0, 10))} />
                </div>
              </Field>

              <FormInput label="Date of Birth" name="dateOfBirth" type="date" required
                max={new Date().toISOString().split('T')[0]}
                value={form.dateOfBirth} onChange={(ev) => set('dateOfBirth', ev.target.value)} error={e('dateOfBirth')} />

              <FormSelect label="Gender" name="gender" required
                value={form.gender} onChange={(ev) => set('gender', ev.target.value)}
                options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }, { value: 'other', label: 'Other' }]}
                placeholder="Select gender" error={e('gender')} />

              {/* Profile Photo */}
              <div className="sm:col-span-2">
                <PhotoCapture
                  value={files.profilePicAdvocate}
                  onChange={(f) => setFile('profilePicAdvocate', f)}
                  error={e('profilePicAdvocate')}
                />
              </div>
            </div>
          </div>

          {/* Password */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <FormSection title="Set Password" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Password" error={e('password')} required>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    placeholder="Password@1234"
                    value={form.password}
                    onChange={(ev) => set('password', ev.target.value)}
                    className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 transition
                      ${e('password') ? 'border-red-400 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-200'}`}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                    {showPass ? 'Hide' : 'Show'}
                  </button>
                </div>
                {form.password && (
                  <div className="mt-1.5 space-y-0.5">
                    {[
                      [/.{8,}/, '8+ characters'],
                      [/[A-Z]/, 'Uppercase letter'],
                      [/[0-9]/, 'Number'],
                      [/[!@#$%^&*]/, 'Special character'],
                    ].map(([regex, label]) => (
                      <p key={label} className={`text-xs flex items-center gap-1 ${regex.test(form.password) ? 'text-green-600' : 'text-gray-400'}`}>
                        <span>{regex.test(form.password) ? '✓' : '○'}</span> {label}
                      </p>
                    ))}
                  </div>
                )}
              </Field>

              <FormInput label="Confirm Password" name="confirmPassword" type={showPass ? 'text' : 'password'}
                required placeholder="Re-enter password"
                value={form.confirmPassword} onChange={(ev) => set('confirmPassword', ev.target.value)}
                error={e('confirmPassword')} />
            </div>
          </div>

          {/* Identity */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <FormSection title="Identity Documents" subtitle="Aadhaar and PAN details" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput label="Aadhaar Number" name="aadhaarNumber" required placeholder="123456789012"
                maxLength={12} value={form.aadhaarNumber}
                onChange={(ev) => set('aadhaarNumber', ev.target.value.replace(/\D/g, '').slice(0, 12))}
                error={e('aadhaarNumber')} />

              <FormInput label="PAN Number" name="panNumber" required placeholder="ABCDE1234F"
                maxLength={10} value={form.panNumber}
                onChange={(ev) => set('panNumber', ev.target.value.toUpperCase().slice(0, 10))}
                error={e('panNumber')} />

              <FormFile label="Aadhaar Front" name="aadhaarFront"
                value={files.aadhaarFront} onChange={(f) => setFile('aadhaarFront', f)} error={e('aadhaarFront')} />

              <FormFile label="Aadhaar Back" name="aadhaarBack"
                value={files.aadhaarBack} onChange={(f) => setFile('aadhaarBack', f)} error={e('aadhaarBack')} />

              <FormFile label="PAN Card" name="panCard"
                value={files.panCard} onChange={(f) => setFile('panCard', f)} error={e('panCard')} />
            </div>
          </div>

          {/* Address */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <FormSection title="Address Details" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Field label="Address" error={e('address')} required>
                  <textarea
                    rows={2} placeholder="House No, Street, Area"
                    value={form.address} onChange={(ev) => set('address', ev.target.value)}
                    className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 transition
                      ${e('address') ? 'border-red-400 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-200'}`}
                  />
                </Field>
              </div>

              <FormInput label="City" name="city" required placeholder="Mumbai"
                value={form.city} onChange={(ev) => set('city', ev.target.value)} error={e('city')} />

              <FormSelect label="State" name="state" required
                value={form.state} onChange={(ev) => set('state', ev.target.value)}
                options={INDIAN_STATES} placeholder="Select state" error={e('state')} />

              <FormInput label="Pincode" name="pincode" required placeholder="110001"
                maxLength={6} value={form.pincode}
                onChange={(ev) => set('pincode', ev.target.value.replace(/\D/g, '').slice(0, 6))}
                error={e('pincode')} />
            </div>
          </div>

          {/* Bar Council */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <FormSection title="Bar Council Details" subtitle="Your legal enrollment information" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput label="Bar Council Number" name="barCouncilNumber" required placeholder="UP/1234/2020"
                value={form.barCouncilNumber} onChange={(ev) => set('barCouncilNumber', ev.target.value)} error={e('barCouncilNumber')} />

              <FormSelect label="Bar Council State" name="barCouncilState" required
                value={form.barCouncilState} onChange={(ev) => set('barCouncilState', ev.target.value)}
                options={INDIAN_STATES} placeholder="Select state" error={e('barCouncilState')} />

              <FormInput label="Year of Enrollment" name="yearOfEnrollment" type="number" required
                placeholder="2019" min="1950" max={new Date().getFullYear()}
                value={form.yearOfEnrollment} onChange={(ev) => set('yearOfEnrollment', ev.target.value)} error={e('yearOfEnrollment')} />

              <FormInput label="Office Address" name="officeAddress" required placeholder="Lucknow GomtiNager"
                value={form.officeAddress} onChange={(ev) => set('officeAddress', ev.target.value)} error={e('officeAddress')} />

              <div className="sm:col-span-2">
                <FormFile label="Bar Council Certificate" name="barCouncilCertificate"
                  value={files.barCouncilCertificate} onChange={(f) => setFile('barCouncilCertificate', f)}
                  error={e('barCouncilCertificate')} />
              </div>

              {/* Practice Areas */}
              <div className="sm:col-span-2 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormSelect label="Practice Group" name="practiceAreaGroup" required
                    value={form.practiceAreaGroup}
                    onChange={(ev) => set('practiceAreaGroup', ev.target.value)}
                    options={practiceAreas.map((g) => g.group)}
                    placeholder={paLoading ? 'Loading...' : 'Select group'}
                    disabled={paLoading} />

                  <FormSelect label="Practice Area" name="practiceAreas" required
                    value=""
                    onChange={(ev) => {
                      const area = ev.target.value;
                      if (area) set('practiceAreas', [...form.practiceAreas, area]);
                    }}
                    options={groupAreas}
                    placeholder={!form.practiceAreaGroup ? 'Select group first' : 'Add area...'}
                    disabled={!form.practiceAreaGroup}
                    error={e('practiceAreas')} />
                </div>

                {/* Selected tags */}
                {form.practiceAreas.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {form.practiceAreas.map((area) => (
                      <span key={area} className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full">
                        {area}
                        <button type="button"
                          onClick={() => set('practiceAreas', form.practiceAreas.filter((a) => a !== area))}
                          className="hover:text-red-500 leading-none">✕</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bank Details */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <FormSection title="Bank & Payment Details" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput label="Account Holder Name" name="accountHolderName" required placeholder="Account Holder Name"
                value={form.accountHolderName} onChange={(ev) => set('accountHolderName', ev.target.value)} error={e('accountHolderName')} />

              <FormInput label="Bank Name" name="bankName" required placeholder="SBI"
                value={form.bankName} onChange={(ev) => set('bankName', ev.target.value)} error={e('bankName')} />

              <FormInput label="Account Number" name="accountNumber" required placeholder="12345678901"
                value={form.accountNumber}
                onChange={(ev) => set('accountNumber', ev.target.value.replace(/\D/g, ''))} error={e('accountNumber')} />

              <FormInput label="IFSC Code" name="ifscCode" required placeholder="SBIN0001234"
                maxLength={11} value={form.ifscCode}
                onChange={(ev) => set('ifscCode', ev.target.value.toUpperCase())} error={e('ifscCode')} />

              <FormInput label="Per Document Fee (₹)" name="perDocumentFee" type="number" required
                placeholder="1200" min="0"
                value={form.perDocumentFee} onChange={(ev) => set('perDocumentFee', ev.target.value)} error={e('perDocumentFee')} />

              <FormInput label="UPI ID" name="upild" required placeholder="name@upi"
                value={form.upild} onChange={(ev) => set('upild', ev.target.value)} error={e('upild')} />
            </div>
          </div>

          {/* Availability */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <FormSection title="Availability" subtitle="When are you available for consultations?" />
            <div className="space-y-4">
              <FormDayPicker
                selected={form.availableDays}
                onChange={(days) => set('availableDays', days)}
                error={e('availableDays')} />

              <div className="grid grid-cols-2 gap-4">
                  <FormInput label="Available From" name="availableFrom" type="time"
                    value={form.availableFrom} onChange={(ev) => set('availableFrom', ev.target.value)} />
                <FormInput label="Available To" name="availableTo" type="time"
                  value={form.availableTo} onChange={(ev) => set('availableTo', ev.target.value)} />
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-semibold py-3 rounded-xl transition-all disabled:opacity-60 flex items-center justify-center gap-2 text-sm"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Submitting Registration...
                </>
              ) : 'Submit Registration'}
            </button>
            <p className="text-center text-xs text-gray-400 mt-3">
              Already registered?{' '}
              <button type="button" onClick={() => navigate('/login')}
                className="text-blue-600 font-medium hover:underline">
                Login here
              </button>
            </p>
          </div>

        </form>
      </div>
    </div>
  );
}
