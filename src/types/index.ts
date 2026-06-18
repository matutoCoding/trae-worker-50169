// Vaccine Batch
export interface VaccineBatch {
  id: string;
  batchNo: string;
  vaccineName: string;
  manufacturer: string;
  productionDate: string;
  expiryDate: string;
  totalQuantity: number;
  usedQuantity: number;
  status: 'normal' | 'warning' | 'recalled' | 'expired';
  createdAt: string;
  storageCondition: string;
}

// Temperature Log
export interface TemperatureLog {
  id: string;
  batchId: string;
  temperature: number;
  recordedAt: string;
  location: string;
  status: 'normal' | 'high' | 'low';
  operator: string;
}

// Flow Record
export interface FlowRecord {
  id: string;
  batchId: string;
  fromLocation: string;
  toLocation: string;
  pointId: string;
  pointName: string;
  quantity: number;
  shippedAt: string;
  arrivedAt?: string;
  operator: string;
  status: 'in_transit' | 'arrived';
}

// Vaccination Point
export interface VaccinationPoint {
  id: string;
  name: string;
  address: string;
  contact: string;
  phone: string;
  district: string;
}

// Recall Order
export interface RecallOrder {
  id: string;
  batchId: string;
  batchNo: string;
  vaccineName: string;
  reason: string;
  level: 'level1' | 'level2' | 'level3';
  status: 'pending' | 'processing' | 'completed';
  initiatedAt: string;
  affectedPoints: number;
  totalQuantity: number;
  sealedQuantity: number;
  confirmations: RecallConfirmation[];
}

export interface RecallConfirmation {
  id: string;
  recallId: string;
  pointId: string;
  pointName: string;
  sealedQuantity: number;
  confirmedAt: string;
  operator: string;
  status: 'confirmed' | 'pending';
  remark?: string;
}

// Time Slot
export interface TimeSlot {
  id: string;
  pointId: string;
  pointName: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  booked: number;
  vaccineName: string;
  status: 'available' | 'partial' | 'full';
}

// Appointment
export interface Appointment {
  id: string;
  slotId: string;
  pointName: string;
  date: string;
  time: string;
  recipientName: string;
  idCard: string;
  phone: string;
  vaccineName: string;
  doseNumber: number;
  totalDoses: number;
  createdAt: string;
  status: 'booked' | 'completed' | 'cancelled';
  occupancyBlockId?: string;
}

// Occupancy Block (merged appointments)
export interface OccupancyBlock {
  id: string;
  recipientIdCard: string;
  recipientName: string;
  phone: string;
  appointmentIds: string[];
  appointments: Appointment[];
  startDate: string;
  endDate: string;
  vaccineName: string;
  totalDoses: number;
  isMerged: boolean;
  status: 'active' | 'split' | 'completed';
  mergedAt: string;
  splitAt?: string;
}

// Alert / Notification
export interface AlertItem {
  id: string;
  type: 'temperature' | 'expiry' | 'recall' | 'system';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'danger';
  timestamp: string;
  read: boolean;
  relatedId?: string;
}
