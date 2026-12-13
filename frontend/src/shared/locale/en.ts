export const sharedEnLocale = {
  loading: 'Loading...',
  save: 'Save',
  cancel: 'Cancel',
  close: 'Close',
  delete: 'Delete',
  edit: 'Edit',
  uploadImage: 'Upload image',
  uploadingImage: 'Uploading...',
  changeImage: 'Change image',
  noImageSelected: 'No image selected',
  selectOption: 'Select an option',
  retry: 'Try again',
  pwaInstallTitle: 'Install RentManager App',
  pwaInstallDesc: 'Add to your home screen for quick access to receipts and bills.',
  pwaInstallIosTip: 'Tap Share in Safari and choose "Add to Home Screen".',
  pwaInstallAction: 'Install',
} as const

export type SharedLocaleKey = keyof typeof sharedEnLocale
