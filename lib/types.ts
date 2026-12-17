export type AssetCategory =
  | 'IT & Elektronik'
  | 'Kendaraan'
  | 'Mesin & Peralatan'
  | 'Furnitur'
  | 'Bangunan/Properti';

export type AssetCondition =
  | 'Sangat Baik'
  | 'Baik'
  | 'Perlu Perbaikan'
  | 'Rusak Berat';

export type AssetStatus =
  | 'Aktif/Baik'
  | 'Maintenance'
  | 'Dipinjam/Mutasi'
  | 'Rusak/Disposed';

export interface Asset {
  id: string;
  code: string;
  name: string;
  category: AssetCategory;
  serialNumber: string;
  location: string;
  pic: string;
  purchaseDate: string; // YYYY-MM-DD
  purchasePrice: number;
  usefulLifeYears: number;
  condition: AssetCondition;
  status: AssetStatus;
  notes?: string;
  updatedAt: string;
}

export type MaintenanceType =
  | 'Servis Berkala'
  | 'Perbaikan'
  | 'Mutasi Lokasi/PIC';

export interface MaintenanceLog {
  id: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  type: MaintenanceType;
  date: string; // YYYY-MM-DD
  nextServiceDate?: string; // YYYY-MM-DD
  cost: number;
  vendorOrTechnician: string;
  fromLocation?: string;
  toLocation?: string;
  fromPic?: string;
  toPic?: string;
  description: string;
  createdBy: string;
}

export interface KopSuratConfig {
  logoBase64: string;
  companyName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  npwp: string;
  city: string;
  signerRole: string;
  signerName: string;
}

export type UserRole = 'admin' | 'super_admin';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  pin: string;
  role: UserRole;
  department: string;
  active: boolean;
}

export type AuditAction =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'MAINTENANCE'
  | 'MUTASI'
  | 'CONFIG'
  | 'USER'
  | 'EXPORT'
  | 'RESET';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorEmail: string;
  actorRole: UserRole;
  action: AuditAction;
  target: string;
  details: string;
}

export interface DepreciationMetrics {
  annualDepreciation: number;
  monthlyDepreciation: number;
  elapsedYears: number;
  accumulatedDepreciation: number;
  bookValue: number;
  depreciationPercent: number;
}

export interface ParsedPromptDraft {
  intent: 'asset' | 'maintenance';
  confidenceLabel: string;
  rawPrompt: string;
  assetDraft?: {
    name: string;
    category: AssetCategory;
    serialNumber: string;
    location: string;
    pic: string;
    purchaseDate: string;
    purchasePrice: number;
    usefulLifeYears: number;
    condition: AssetCondition;
    status: AssetStatus;
    notes: string;
  };
  maintenanceDraft?: {
    assetId: string;
    type: MaintenanceType;
    date: string;
    nextServiceDate: string;
    cost: number;
    vendorOrTechnician: string;
    toLocation: string;
    toPic: string;
    description: string;
    setAssetStatus: AssetStatus;
  };
}

export type WorkspaceTab = 'aset' | 'analitik' | 'maintenance' | 'kop' | 'admin';
