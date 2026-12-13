import * as yup from 'yup'

export const tenantFormSchema = yup.object({
  name: yup.string().required('Tenant name is required'),
  phone: yup.string().required('Phone number is required'),
  email: yup.string().email('Enter a valid email').default(''),
  roomId: yup.string().required('Select a room'),
  billingDayOfMonth: yup
    .number()
    .typeError('Billing day must be a number')
    .min(1, 'Min day is 1')
    .max(31, 'Max day is 31')
    .required('Billing day is required'),
  monthlyRent: yup
    .number()
    .typeError('Rent must be a number')
    .min(0, 'Cannot be negative')
    .required('Monthly rent is required'),
  electricityRatePerUnit: yup
    .number()
    .typeError('Rate must be a number')
    .min(0, 'Cannot be negative')
    .required('Electricity rate is required'),
  securityDeposit: yup
    .number()
    .typeError('Deposit must be a number')
    .min(0, 'Cannot be negative')
    .default(0),
  moveInDate: yup.string().required('Move-in date is required'),
  initialMeterReading: yup
    .number()
    .typeError('Reading must be a number')
    .min(0, 'Cannot be negative')
    .default(0),
  initialMeterPhotoUrl: yup.string().default(''),
  kycDocumentUrl: yup.string().default(''),
  notes: yup.string().default(''),
})
