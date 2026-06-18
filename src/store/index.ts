import { create } from 'zustand';
import {
  VaccineBatch,
  TemperatureLog,
  FlowRecord,
  VaccinationPoint,
  RecallOrder,
  RecallConfirmation,
  TimeSlot,
  Appointment,
  OccupancyBlock,
  AlertItem,
} from '@/types';
import {
  mockVaccineBatches,
  mockVaccinePoints,
  mockFlowRecords,
  mockRecallOrders,
  mockAppointments,
  mockOccupancyBlocks,
  mockAlerts,
  generateTemperatureLogs,
  generateTimeSlots,
} from '@/data/mockData';

interface AppState {
  vaccineBatches: VaccineBatch[];
  vaccinePoints: VaccinationPoint[];
  temperatureLogs: Record<string, TemperatureLog[]>;
  flowRecords: FlowRecord[];
  recallOrders: RecallOrder[];
  timeSlots: TimeSlot[];
  appointments: Appointment[];
  occupancyBlocks: OccupancyBlock[];
  alerts: AlertItem[];

  getTemperatureLogs: (batchId: string) => TemperatureLog[];
  getFlowRecordsByBatch: (batchId: string) => FlowRecord[];
  getBatchByNo: (batchNo: string) => VaccineBatch | undefined;
  getPointsByBatch: (batchId: string) => { point: VaccinationPoint; quantity: number }[];
  addBatch: (batch: Omit<VaccineBatch, 'id' | 'createdAt' | 'usedQuantity'>) => void;
  initiateRecall: (data: { batchId: string; reason: string; level: 'level1' | 'level2' | 'level3' }) => void;
  confirmRecall: (recallId: string, pointId: string, quantity: number, remark?: string) => void;
  mergeOccupancy: (appointmentIds: string[]) => void;
  splitOccupancy: (blockId: string, keepAppointmentId: string) => void;
  markAlertRead: (alertId: string) => void;
  addTemperatureLog: (batchId: string, temp: number, location: string) => void;
  cancelAppointment: (appointmentId: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  vaccineBatches: mockVaccineBatches,
  vaccinePoints: mockVaccinePoints,
  temperatureLogs: {},
  flowRecords: mockFlowRecords,
  recallOrders: mockRecallOrders,
  timeSlots: generateTimeSlots(),
  appointments: mockAppointments,
  occupancyBlocks: mockOccupancyBlocks,
  alerts: mockAlerts,

  getTemperatureLogs: (batchId: string) => {
    const existing = get().temperatureLogs[batchId];
    if (existing) return existing;
    const logs = generateTemperatureLogs(batchId);
    set((s) => ({ temperatureLogs: { ...s.temperatureLogs, [batchId]: logs } }));
    return logs;
  },

  getFlowRecordsByBatch: (batchId: string) => {
    return get().flowRecords.filter((f) => f.batchId === batchId);
  },

  getBatchByNo: (batchNo: string) => {
    return get().vaccineBatches.find((b) => b.batchNo === batchNo);
  },

  getPointsByBatch: (batchId: string) => {
    const flows = get().flowRecords.filter((f) => f.batchId === batchId && f.pointId);
    const result: { point: VaccinationPoint; quantity: number }[] = [];
    flows.forEach((f) => {
      const point = get().vaccinePoints.find((p) => p.id === f.pointId);
      if (point) {
        result.push({ point, quantity: f.quantity });
      }
    });
    return result;
  },

  addBatch: (batch) => {
    const newBatch: VaccineBatch = {
      ...batch,
      id: `vb_${Date.now()}`,
      usedQuantity: 0,
      createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
    };
    set((s) => ({ vaccineBatches: [newBatch, ...s.vaccineBatches] }));
  },

  initiateRecall: ({ batchId, reason, level }) => {
    const batch = get().vaccineBatches.find((b) => b.id === batchId);
    if (!batch) return;
    const points = get().getPointsByBatch(batchId);
    const confirmations: RecallConfirmation[] = points.map(({ point }, idx) => ({
      id: `rc_${Date.now()}_${idx}`,
      recallId: '',
      pointId: point.id,
      pointName: point.name,
      sealedQuantity: 0,
      confirmedAt: '',
      operator: '',
      status: 'pending',
    }));
    const totalQuantity = points.reduce((sum, p) => sum + p.quantity, 0);
    const newRecall: RecallOrder = {
      id: `ro_${Date.now()}`,
      batchId,
      batchNo: batch.batchNo,
      vaccineName: batch.vaccineName,
      reason,
      level,
      status: 'processing',
      initiatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      affectedPoints: points.length,
      totalQuantity,
      sealedQuantity: 0,
      confirmations: confirmations.map((c) => ({ ...c, recallId: `ro_${Date.now()}` })),
    };
    set((s) => ({
      recallOrders: [newRecall, ...s.recallOrders],
      vaccineBatches: s.vaccineBatches.map((b) => (b.id === batchId ? { ...b, status: 'recalled' } : b)),
      alerts: [
        {
          id: `al_${Date.now()}`,
          type: 'recall',
          title: '紧急召回通知',
          message: `批号 ${batch.batchNo} ${batch.vaccineName} 需立即召回`,
          severity: 'danger',
          timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
          read: false,
          relatedId: newRecall.id,
        },
        ...s.alerts,
      ],
    }));
  },

  confirmRecall: (recallId, pointId, quantity, remark) => {
    set((s) => ({
      recallOrders: s.recallOrders.map((r) => {
        if (r.id !== recallId) return r;
        const newConfirmations = r.confirmations.map((c) =>
          c.pointId === pointId
            ? {
                ...c,
                sealedQuantity: quantity,
                confirmedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
                operator: '当前用户',
                status: 'confirmed',
                remark,
              }
            : c
        );
        const allConfirmed = newConfirmations.every((c) => c.status === 'confirmed');
        const sealed = newConfirmations.reduce((sum, c) => sum + c.sealedQuantity, 0);
        return {
          ...r,
          confirmations: newConfirmations,
          sealedQuantity: sealed,
          status: allConfirmed ? 'completed' : 'processing',
        };
      }),
    }));
  },

  mergeOccupancy: (appointmentIds) => {
    const appts = get().appointments.filter((a) => appointmentIds.includes(a.id));
    if (appts.length < 2) return;
    const first = appts[0];
    const blockId = `ob_${Date.now()}`;
    const newBlock: OccupancyBlock = {
      id: blockId,
      recipientIdCard: first.idCard,
      recipientName: first.recipientName,
      phone: first.phone,
      appointmentIds,
      appointments: appts,
      startDate: appts.reduce((min, a) => (a.date < min ? a.date : min), appts[0].date),
      endDate: appts.reduce((max, a) => (a.date > max ? a.date : max), appts[0].date),
      vaccineName: first.vaccineName,
      totalDoses: appts.length,
      isMerged: true,
      status: 'active',
      mergedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
    };
    set((s) => ({
      occupancyBlocks: [newBlock, ...s.occupancyBlocks],
      appointments: s.appointments.map((a) =>
        appointmentIds.includes(a.id) ? { ...a, occupancyBlockId: blockId } : a
      ),
    }));
  },

  splitOccupancy: (blockId, keepAppointmentId) => {
    set((s) => {
      const block = s.occupancyBlocks.find((b) => b.id === blockId);
      if (!block) return s;
      const remainingIds = block.appointmentIds.filter((id) => id !== keepAppointmentId);
      const cancelledId = block.appointmentIds.find((id) => id === keepAppointmentId);
      return {
        occupancyBlocks: s.occupancyBlocks.map((b) =>
          b.id === blockId
            ? {
                ...b,
                isMerged: false,
                status: 'split',
                splitAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
                appointmentIds: remainingIds,
                appointments: b.appointments.filter((a) => a.id !== cancelledId),
              }
            : b
        ),
        appointments: s.appointments.map((a) =>
          a.id === cancelledId ? { ...a, status: 'cancelled', occupancyBlockId: undefined } : a
        ),
      };
    });
  },

  markAlertRead: (alertId) => {
    set((s) => ({
      alerts: s.alerts.map((a) => (a.id === alertId ? { ...a, read: true } : a)),
    }));
  },

  addTemperatureLog: (batchId, temp, location) => {
    const status: 'normal' | 'high' | 'low' = temp > 8 ? 'high' : temp < 2 ? 'low' : 'normal';
    const log: TemperatureLog = {
      id: `tl_${Date.now()}`,
      batchId,
      temperature: temp,
      recordedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      location,
      status,
      operator: '当前用户',
    };
    set((s) => ({
      temperatureLogs: {
        ...s.temperatureLogs,
        [batchId]: [log, ...(s.temperatureLogs[batchId] || [])],
      },
      alerts:
        status !== 'normal'
          ? [
              {
                id: `al_${Date.now()}`,
                type: 'temperature',
                title: '冷链温度异常',
                message: `温度记录 ${temp}℃ ${status === 'high' ? '超出上限' : '低于下限'}`,
                severity: 'warning',
                timestamp: log.recordedAt,
                read: false,
                relatedId: batchId,
              },
              ...s.alerts,
            ]
          : s.alerts,
    }));
  },

  cancelAppointment: (appointmentId) => {
    set((s) => ({
      appointments: s.appointments.map((a) =>
        a.id === appointmentId ? { ...a, status: 'cancelled', occupancyBlockId: undefined } : a
      ),
    }));
  },
}));
