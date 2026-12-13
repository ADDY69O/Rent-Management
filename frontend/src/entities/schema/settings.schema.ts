import * as yup from 'yup'

export const paymentFormSchema = yup.object({
  amount: yup
    .number()
    .typeError('Amount must be a number')
    .moreThan(0, 'Amount must be greater than 0')
    .required('Amount is required'),
  method: yup.string().required('Payment method is required'),
  referenceNote: yup.string().default(''),
  paidAt: yup.string().required('Payment date is required'),
})

export const settingsFormSchema = yup.object({
  houseName: yup.string().required('House name is required'),
  addressLine1: yup.string().default(''),
  addressLine2: yup.string().default(''),
  city: yup.string().default(''),
  pincode: yup.string().default(''),
  ownerName: yup.string().default(''),
  contactPhone: yup.string().default(''),
  globalQrImageUrl: yup.string().default(''),
  upiId: yup.string().default(''),
  reminderEmail: yup.string().email('Enter a valid email').default(''),
  overdueReminderDays: yup
    .number()
    .typeError('Must be a number')
    .min(1)
    .max(30)
    .default(5),
  currencySymbol: yup.string().default('₹'),
})
