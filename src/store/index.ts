import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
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
  addBatch: (batch: Omit<VaccineBatch, 'id' | 'createdAt' | 'usedQuantity'>) => boolean;
  addFlowRecord: (data: { batchId: string; pointId: string; quantity: number; fromLocation?: string }) => boolean;
  initiateRecall: (data: { batchId: string; reason: string; level: 'level1' | 'level2' | 'level3' }) => void;
  confirmRecall: (recallId: string, pointId: string, quantity: number, remark?: string) => void;
  mergeOccupancy: (appointmentIds: string[]) => void;
  splitOccupancy: (blockId: string, cancelFromAppointmentId: string) => void;
  markAlertRead: (alertId: string) => void;
  addTemperatureLog: (batchId: string, temp: number, location: string) => void;
  cancelAppointment: (appointmentId: string) => void;
}

const initialState = {
  vaccineBatches: mockVaccineBatches,
  vaccinePoints: mockVaccinePoints,
  temperatureLogs: {},
  flowRecords: mockFlowRecords,
  recallOrders: mockRecallOrders,
  timeSlots: generateTimeSlots(),
  appointments: mockAppointments,
  occupancyBlocks: mockOccupancyBlocks,
  alerts: mockAlerts,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,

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
        if (!batch.expiryDate || !batch.productionDate) {
          alert('请填写完整的生产日期和有效期');
          return false;
        }
        if (batch.totalQuantity <= 0) {
          alert('疫苗数量必须大于 0');
          return false;
        }
        if (new Date(batch.expiryDate) <= new Date(batch.productionDate)) {
          alert('有效期必须晚于生产日期');
          return false;
        }

        const newBatch: VaccineBatch = {
          ...batch,
          id: `vb_${Date.now()}`,
          usedQuantity: 0,
          createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        };
        set((s) => ({ vaccineBatches: [newBatch, ...s.vaccineBatches] }));
        return true;
      },

      addFlowRecord: ({ batchId, pointId, quantity, fromLocation }) => {
        const batch = get().vaccineBatches.find((b) => b.id === batchId);
        const point = get().vaccinePoints.find((p) => p.id === pointId);
        if (!batch || !point) {
          alert('批次或接种点不存在');
          return false;
        }
        if (quantity <= 0) {
          alert('分发数量必须大于 0');
          return false;
        }
        const availableQty = batch.totalQuantity - batch.usedQuantity;
        if (quantity > availableQty) {
          alert(`库存不足，当前可用 ${availableQty} 支`);
          return false;
        }

        const newFlow: FlowRecord = {
          id: `fr_${Date.now()}`,
          batchId,
          fromLocation: fromLocation || '市疾控中心冷库',
          toLocation: point.name,
          pointId: point.id,
          pointName: point.name,
          quantity,
          shippedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
          arrivedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
          operator: '当前用户',
          status: 'arrived',
        };
        set((s) => ({
          flowRecords: [newFlow, ...s.flowRecords],
          vaccineBatches: s.vaccineBatches.map((b) =>
            b.id === batchId ? { ...b, usedQuantity: b.usedQuantity + quantity } : b
          ),
        }));
        return true;
      },

      initiateRecall: ({ batchId, reason, level }) => {
        const batch = get().vaccineBatches.find((b) => b.id === batchId);
        if (!batch) return;
        const points = get().getPointsByBatch(batchId);
        const recallId = `ro_${Date.now()}`;
        const confirmations: RecallConfirmation[] = points.map(({ point }, idx) => ({
          id: `rc_${Date.now()}_${idx}`,
          recallId,
          pointId: point.id,
          pointName: point.name,
          sealedQuantity: 0,
          confirmedAt: '',
          operator: '',
          status: 'pending' as const,
        }));
        const totalQuantity = points.reduce((sum, p) => sum + p.quantity, 0);
        const newRecall: RecallOrder = {
          id: recallId,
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
          confirmations,
        };
        set((s) => ({
          recallOrders: [newRecall, ...s.recallOrders],
          vaccineBatches: s.vaccineBatches.map((b) =>
            b.id === batchId ? { ...b, status: 'recalled' } : b
          ),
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
            const newConfirmations: RecallConfirmation[] = r.confirmations.map((c) =>
              c.pointId === pointId
                ? {
                    ...c,
                    sealedQuantity: quantity,
                    confirmedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
                    operator: '当前用户',
                    status: 'confirmed' as const,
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
              status: (allConfirmed ? 'completed' : 'processing') as const,
            };
          }),
        }));
      },

      mergeOccupancy: (appointmentIds) => {
        const appts = get().appointments.filter((a) => appointmentIds.includes(a.id));
        if (appts.length < 2) return;
        const first = appts[0];
        const blockId = `ob_${Date.now()}`;
        const sortedAppts = [...appts].sort((a, b) => a.date.localeCompare(b.date));
        const newBlock: OccupancyBlock = {
          id: blockId,
          recipientIdCard: first.idCard,
          recipientName: first.recipientName,
          phone: first.phone,
          appointmentIds: sortedAppts.map((a) => a.id),
          appointments: sortedAppts,
          startDate: sortedAppts[0].date,
          endDate: sortedAppts[sortedAppts.length - 1].date,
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

      splitOccupancy: (blockId, cancelFromAppointmentId) => {
        set((s) => {
          const block = s.occupancyBlocks.find((b) => b.id === blockId);
          if (!block || !block.isMerged) return s;

          const sortedAppts = [...block.appointments].sort((a, b) =>
            a.date.localeCompare(b.date) || a.time.localeCompare(b.time)
          );
          const cancelIndex = sortedAppts.findIndex((a) => a.id === cancelFromAppointmentId);
          if (cancelIndex === -1) return s;

          const keepAppts = sortedAppts.slice(0, cancelIndex);
          const cancelAppts = sortedAppts.slice(cancelIndex);
          const keepIds = keepAppts.map((a) => a.id);
          const cancelIds = cancelAppts.map((a) => a.id);

          return {
            occupancyBlocks: s.occupancyBlocks.map((b) =>
              b.id === blockId
                ? {
                    ...b,
                    isMerged: keepAppts.length >= 2,
                    status: 'split' as const,
                    splitAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
                    appointmentIds: keepIds,
                    appointments: keepAppts,
                    endDate: keepAppts.length > 0 ? keepAppts[keepAppts.length - 1].date : b.startDate,
                    totalDoses: keepAppts.length,
                  }
                : b
            ),
            appointments: s.appointments.map((a) =>
              cancelIds.includes(a.id)
                ? { ...a, status: 'cancelled' as const, occupancyBlockId: undefined }
                : keepIds.includes(a.id)
                ? { ...a, occupancyBlockId: keepAppts.length >= 2 ? blockId : undefined }
                : a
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
            a.id === appointmentId
              ? { ...a, status: 'cancelled' as const, occupancyBlockId: undefined }
              : a
          ),
        }));
      },
    }),
    {
      name: 'vaccine-cold-chain-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        vaccineBatches: state.vaccineBatches,
        temperatureLogs: state.temperatureLogs,
        flowRecords: state.flowRecords,
        recallOrders: state.recallOrders,
        appointments: state.appointments,
        occupancyBlocks: state.occupancyBlocks,
        alerts: state.alerts,
      }),
    }
  )
);
