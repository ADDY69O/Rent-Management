import * as yup from 'yup'

export const roomFormSchema = yup.object({
  roomNumber: yup.string().required('Room number is required'),
  floor: yup.string().default(''),
  baseRent: yup
    .number()
    .typeError('Base rent must be a number')
    .min(0, 'Cannot be negative')
    .required('Base rent is required'),
  electricityRatePerUnit: yup
    .number()
    .typeError('Rate must be a number')
    .min(0, 'Cannot be negative')
    .required('Electricity rate is required'),
  notes: yup.string().default(''),
})
