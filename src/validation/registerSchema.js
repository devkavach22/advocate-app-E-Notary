import {
  validateRequired,
  validateEmail,
  validateMobile,
  validatePassword,
  validateConfirmPassword,
  validateAadhaar,
  validatePAN,
  validatePincode,
  validateIFSC,
  validateFile,
} from '../utils/validators';

/**
 * validateRegisterForm
 * Validates all register form fields and files.
 * Returns an errors object — empty string means valid.
 *
 * @param {object} form  - form state
 * @param {object} files - file state
 * @returns {object} errors
 */
export function validateRegisterForm(form, files) {
  return {
    fullName:           validateRequired(form.fullName, 'Full name'),
    email:              validateEmail(form.email),
    mobile:             validateMobile(form.mobile),
    password:           validatePassword(form.password),
    confirmPassword:    validateConfirmPassword(form.confirmPassword, form.password),
    dateOfBirth:        validateRequired(form.dateOfBirth, 'Date of birth'),
    gender:             validateRequired(form.gender, 'Gender'),
    aadhaarNumber:      validateAadhaar(form.aadhaarNumber),
    panNumber:          validatePAN(form.panNumber),
    address:            validateRequired(form.address, 'Address'),
    city:               validateRequired(form.city, 'City'),
    state:              validateRequired(form.state, 'State'),
    pincode:            validatePincode(form.pincode),
    barCouncilNumber:   validateRequired(form.barCouncilNumber, 'Bar council number'),
    barCouncilState:    validateRequired(form.barCouncilState, 'Bar council state'),
    yearOfEnrollment:   validateRequired(form.yearOfEnrollment, 'Year of enrollment'),
    officeAddress:      validateRequired(form.officeAddress, 'Office address'),
    accountHolderName:  validateRequired(form.accountHolderName, 'Account holder name'),
    bankName:           validateRequired(form.bankName, 'Bank name'),
    accountNumber:      validateRequired(form.accountNumber, 'Account number'),
    ifscCode:           validateIFSC(form.ifscCode),
    perDocumentFee:     validateRequired(form.perDocumentFee, 'Per document fee'),
    upild:              validateRequired(form.upild, 'UPI ID'),
    availableDays:      form.availableDays.length === 0 ? 'Select at least one day' : '',
    practiceAreas:      form.practiceAreas.length === 0 ? 'Select at least one practice area' : '',
    aadhaarFront:       validateFile(files.aadhaarFront, 'Aadhaar front'),
    aadhaarBack:        validateFile(files.aadhaarBack, 'Aadhaar back'),
    panCard:            validateFile(files.panCard, 'PAN card'),
    barCouncilCertificate: validateFile(files.barCouncilCertificate, 'Bar council certificate'),
    profilePicAdvocate: validateFile(files.profilePicAdvocate, 'Profile photo'),
  };
}

/**
 * isFormValid — returns true if no errors exist
 */
export const isFormValid = (errors) =>
  Object.values(errors).every((e) => !e);
