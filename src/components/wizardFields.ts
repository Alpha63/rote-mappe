export const fieldsForStep: Record<number, string[]> = {
  1: [
    'salutation', 'firstName', 'middleName', 'lastName',
    'street', 'houseNumber', 'zipCode', 'city',
    'maritalStatus', 'marriageDate', 'divorceDate',
    'childrenCount', 'children', 'birthDate', 'birthPlace', 'birthCountry',
    'taxId', 'socialSecurityNumber', 'employment', 'contacts',
    'doNotNotifyContacts', 'documentTitle'
  ],
  2: ['lifeEvents'],
  3: ['medicalData', 'medicalNotes', 'organDonorDocument'],
  4: ['bankAccounts', 'financeNotes', 'otherAssets', 'realEstates', 'vehicles', 'automotiveClubs'],
  5: ['contracts', 'subscriptions', 'serviceProviders', 'meterNumbers', 'contractNotes'],
  6: ['digitalIdentities', 'devicePINs', 'digitalLegacySocialMedia', 'digitalLegacyCloud'],
  7: [
    'idCard', 'passport', 'driversLicense', 'birthCertificate',
    'marriageCertificate', 'divorceCertificate', 'certificates',
    'otherDocuments', 'documentNotes'
  ],
  8: [
    'testamentLocation', 'testamentDocument', 'patientenverfuegung',
    'vorsorgevollmacht', 'betreuungsverfuegung', 'bestattungsverfuegung',
    'customPowersOfAttorney', 'poaNotes'
  ],
  9: ['keys', 'pets', 'generalNotes'],
  10: ['customChapters'],
  11: [],
};
