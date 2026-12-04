export type Salutation = 'Herr' | 'Frau' | 'Divers' | '';
export type MaritalStatus = 'ledig' | 'verheiratet' | 'geschieden';

export interface BankAccount {
  id: string;
  iban: string;
  bic: string;
  bankName: string;
  bankAddress: string;
  accountHolder: string;
  powerOfAttorneys: BankPowerOfAttorney[];
}

export interface BankPowerOfAttorney {
  id: string;
  firstName: string;
  lastName: string;
  address: string;
  birthDate: string;
  phone: string;
}

export interface ScannedDocument {
  id: string;
  name: string;
  documentAction: string;
  fileData: string | null; // base64 data url for the image
  fileType: string | null; // e.g. image/png, image/jpeg
}

export interface Certificate {
  id: string;
  school: string;
  degree: string;
  year: string;
  document: ScannedDocument;
}

export interface KeyEntry {
  id: string;
  name: string;
  purpose: string;
  location: string;
}

export interface Contact {
  id: string;
  type: string;
  name: string;
  phone: string;
  email: string;
}

export interface DigitalIdentityEntry {
  id: string;
  type: 'account' | 'heading';
  title: string;
  username: string;
  password: string;
  url: string;
}

export interface Contract {
  id: string;
  type: string;
  provider: string;
  contractNumber: string;
}

export interface OtherAsset {
  id: string;
  type: string; // Used for entryType if heading, else asset type
  description: string;
  isHeading?: boolean;
  title?: string;
}

export interface RealEstate {
  id: string;
  type: string;
  address: string;
  country: string;
}

export interface Child {
  id: string;
  firstName: string;
  middleName: string;
  lastName: string;
  birthDate: string;
  birthPlace: string;
  phone: string;
}

export interface CustomChapter {
  id: string;
  title: string;
  content: string;
}

export type LifeEventCategory = 'family' | 'education' | 'career' | 'residence';
export type LifeEventType =
  | 'birth'
  | 'marriage'
  | 'divorce'
  | 'childBirth'
  | 'childDeath'
  | 'spouseDeath'
  | 'otherFamily'
  | 'school'
  | 'study'
  | 'career'
  | 'residence';

export interface LifeEvent {
  id: string;
  category: LifeEventCategory;
  type: LifeEventType;
  fromDate: string;
  toDate: string;
  institution: string;
  title: string;
  personName: string;
  street: string;
  houseNumber: string;
  zipCode: string;
  city: string;
  country: string;
  notes: string;
}

export interface Vehicle {
  id: string;
  type: string;
  licensePlate: string;
  insurance: string;
  financing: string;
  documentLocation: string;
}

export interface Pet {
  id: string;
  name: string;
  species: string;
  caregiver: string;
  vetInfo: string;
  chipId: string;
  notes: string;
}

export interface Subscription {
  id: string;
  provider: string;
  customerNumber: string;
  cancellationNotice: string;
}

export interface ServiceProvider {
  id: string;
  role: string;
  name: string;
  contact: string;
}

export interface FormData {
  documentTitle?: string;
  // Basisdaten
  salutation: Salutation;
  firstName: string;
  middleName: string;
  lastName: string;
  street: string;
  houseNumber: string;
  zipCode: string;
  city: string;
  maritalStatus: MaritalStatus;
  marriageDate: string;
  divorceDate: string;
  childrenCount: string;
  children: Child[];

  // Finanzen
  bankAccounts: BankAccount[];
  financeNotes: string;

  // Kontakte
  contacts: Contact[];
  doNotNotifyContacts: Contact[];

  // Arbeit
  employment?: {
    status: 'Angestellter' | 'Selbstständiger' | '';
    companyName: string;
    street: string;
    zipCode: string;
    city: string;
    position: string;
    employeeId: string;
    workEmail: string;
    emergencyContacts: Contact[];
  };

  digitalIdentities: DigitalIdentityEntry[];
  devicePINs?: string;

  // Ausweise und Dokumente
  idCard: ScannedDocument;
  passport: ScannedDocument;
  driversLicense: ScannedDocument;
  birthCertificate?: ScannedDocument;
  marriageCertificate?: ScannedDocument;
  divorceCertificate?: ScannedDocument;
  organDonorDocument?: ScannedDocument;
  patientenverfuegung?: ScannedDocument;
  vorsorgevollmacht?: ScannedDocument;
  betreuungsverfuegung?: ScannedDocument;
  bestattungsverfuegung?: ScannedDocument;
  testamentDocument?: ScannedDocument;
  certificates: Certificate[];
  keys: KeyEntry[];
  customPowersOfAttorney: ScannedDocument[];
  otherDocuments: ScannedDocument[];

  birthDate?: string;
  birthPlace?: string;
  birthCountry?: string;
  taxId?: string;
  socialSecurityNumber?: string;
  medicalData: {
    bloodType: string;
    organDonor: boolean | null;
    explicitOrganDonationContradiction: boolean;
    conditions: string;
    medications: string;
    allergies: string;
    doctors: {
      id: string;
      type: string;
      name: string;
      phone: string;
      website: string;
      address: string;
    }[];
  };
  otherAssets: OtherAsset[];
  realEstates: RealEstate[];
  contracts: Contract[];
  contractNotes?: string;
  testamentLocation?: string;
  generalNotes?: string;
  medicalNotes?: string;
  documentNotes?: string;
  poaNotes?: string;
  customChapters: CustomChapter[];
  lifeEvents: LifeEvent[];

  // Neu
  vehicles: Vehicle[];
  automotiveClubs?: string;
  pets: Pet[];
  subscriptions: Subscription[];
  digitalLegacySocialMedia?: string;
  digitalLegacyCloud?: string;
  serviceProviders: ServiceProvider[];
  meterNumbers?: string;
}

export const initialFormData: FormData = {
  documentTitle: 'NOTFALLAKTE',
  salutation: '',
  firstName: '',
  middleName: '',
  lastName: '',
  street: '',
  houseNumber: '',
  zipCode: '',
  city: '',
  maritalStatus: 'ledig',
  marriageDate: '',
  divorceDate: '',
  childrenCount: '0',
  children: [],
  bankAccounts: [],
  contacts: [],
  doNotNotifyContacts: [],
  employment: {
    status: '',
    companyName: '',
    street: '',
    zipCode: '',
    city: '',
    position: '',
    employeeId: '',
    workEmail: '',
    emergencyContacts: []
  },
  financeNotes: '',
  digitalIdentities: [],
  devicePINs: '',
  idCard: { id: 'idcard', name: 'Personalausweis', documentAction: 'placeholder', fileData: null, fileType: null },
  passport: { id: 'passport', name: 'Reisepass', documentAction: 'placeholder', fileData: null, fileType: null },
  driversLicense: { id: 'driverslicense', name: 'Führerschein', documentAction: 'placeholder', fileData: null, fileType: null },
  birthCertificate: undefined,
  marriageCertificate: undefined,
  divorceCertificate: undefined,
  organDonorDocument: { id: 'organdonor', name: 'Organspendeausweis', documentAction: 'placeholder', fileData: null, fileType: null },
  patientenverfuegung: undefined,
  vorsorgevollmacht: undefined,
  betreuungsverfuegung: undefined,
  bestattungsverfuegung: undefined,
  testamentDocument: undefined,
  certificates: [],
  keys: [],
  customPowersOfAttorney: [],
  otherDocuments: [],
  birthDate: '',
  birthPlace: '',
  birthCountry: '',
  taxId: '',
  socialSecurityNumber: '',
  medicalData: {
    bloodType: '',
    organDonor: false,
    explicitOrganDonationContradiction: false,
    conditions: '',
    medications: '',
    allergies: '',
    doctors: []
  },
  otherAssets: [],
  realEstates: [],
  contracts: [],
  testamentLocation: '',
  generalNotes: '',
  medicalNotes: '',
  documentNotes: '',
  poaNotes: '',
  contractNotes: '',
  customChapters: [],
  lifeEvents: [],
  vehicles: [],
  automotiveClubs: '',
  pets: [],
  subscriptions: [],
  digitalLegacySocialMedia: '',
  digitalLegacyCloud: '',
  serviceProviders: [],
  meterNumbers: '',
};
