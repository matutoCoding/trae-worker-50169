import {
  VaccineBatch,
  TemperatureLog,
  FlowRecord,
  VaccinationPoint,
  RecallOrder,
  TimeSlot,
  Appointment,
  OccupancyBlock,
  AlertItem,
} from '@/types';

export const mockVaccinePoints: VaccinationPoint[] = [
  { id: 'vp001', name: '朝阳区第一接种点', address: '朝阳区建国路88号', contact: '张医生', phone: '010-12345678', district: '朝阳区' },
  { id: 'vp002', name: '海淀区社区卫生中心', address: '海淀区中关村大街1号', contact: '李医生', phone: '010-23456789', district: '海淀区' },
  { id: 'vp003', name: '西城区妇幼保健院', address: '西城区西单北大街3号', contact: '王医生', phone: '010-34567890', district: '西城区' },
  { id: 'vp004', name: '东城区预防接种门诊', address: '东城区王府井大街5号', contact: '赵医生', phone: '010-45678901', district: '东城区' },
  { id: 'vp005', name: '丰台区疾控中心', address: '丰台区南三环西路16号', contact: '孙医生', phone: '010-56789012', district: '丰台区' },
];

export const mockVaccineBatches: VaccineBatch[] = [
  {
    id: 'vb001',
    batchNo: 'CV202601001',
    vaccineName: '新冠疫苗（灭活）',
    manufacturer: '国药集团北京生物',
    productionDate: '2026-01-15',
    expiryDate: '2027-07-15',
    totalQuantity: 5000,
    usedQuantity: 3200,
    status: 'normal',
    createdAt: '2026-01-20 09:00:00',
    storageCondition: '2-8℃冷藏',
  },
  {
    id: 'vb002',
    batchNo: 'CV202602015',
    vaccineName: '新冠疫苗（灭活）',
    manufacturer: '北京科兴中维',
    productionDate: '2026-02-10',
    expiryDate: '2027-08-10',
    totalQuantity: 8000,
    usedQuantity: 4500,
    status: 'normal',
    createdAt: '2026-02-15 10:30:00',
    storageCondition: '2-8℃冷藏',
  },
  {
    id: 'vb003',
    batchNo: 'FLU202512008',
    vaccineName: '流感疫苗',
    manufacturer: '华兰生物',
    productionDate: '2025-12-01',
    expiryDate: '2026-06-30',
    totalQuantity: 3000,
    usedQuantity: 2800,
    status: 'warning',
    createdAt: '2025-12-10 14:00:00',
    storageCondition: '2-8℃冷藏',
  },
  {
    id: 'vb004',
    batchNo: 'HPV202603022',
    vaccineName: 'HPV九价疫苗',
    manufacturer: '默沙东',
    productionDate: '2026-03-05',
    expiryDate: '2029-03-05',
    totalQuantity: 1500,
    usedQuantity: 600,
    status: 'normal',
    createdAt: '2026-03-10 11:00:00',
    storageCondition: '2-8℃冷藏',
  },
  {
    id: 'vb005',
    batchNo: 'CV202509045',
    vaccineName: '新冠疫苗（灭活）',
    manufacturer: '国药集团北京生物',
    productionDate: '2025-09-10',
    expiryDate: '2026-06-18',
    totalQuantity: 4000,
    usedQuantity: 3950,
    status: 'expired',
    createdAt: '2025-09-15 16:00:00',
    storageCondition: '2-8℃冷藏',
  },
  {
    id: 'vb006',
    batchNo: 'DTaP202601003',
    vaccineName: '百白破疫苗',
    manufacturer: '武汉生物',
    productionDate: '2026-01-08',
    expiryDate: '2028-01-08',
    totalQuantity: 2000,
    usedQuantity: 450,
    status: 'normal',
    createdAt: '2026-01-12 08:30:00',
    storageCondition: '2-8℃冷藏',
  },
  {
    id: 'vb007',
    batchNo: 'CV202604078',
    vaccineName: '新冠疫苗（mRNA）',
    manufacturer: '上海复星医药',
    productionDate: '2026-04-12',
    expiryDate: '2027-04-12',
    totalQuantity: 2500,
    usedQuantity: 0,
    status: 'recalled',
    createdAt: '2026-04-18 13:00:00',
    storageCondition: '-20℃冷冻',
  },
  {
    id: 'vb008',
    batchNo: 'MMR202602056',
    vaccineName: '麻腮风疫苗',
    manufacturer: '上海生物',
    productionDate: '2026-02-20',
    expiryDate: '2028-02-20',
    totalQuantity: 3500,
    usedQuantity: 1200,
    status: 'normal',
    createdAt: '2026-02-25 10:00:00',
    storageCondition: '2-8℃冷藏',
  },
];

export const generateTemperatureLogs = (batchId: string): TemperatureLog[] => {
  const logs: TemperatureLog[] = [];
  const now = new Date();
  for (let i = 24; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    let temp = 3 + Math.random() * 3;
    let status: 'normal' | 'high' | 'low' = 'normal';
    if (i === 15) { temp = 9.2; status = 'high'; }
    if (i === 8) { temp = 1.1; status = 'low'; }
    logs.push({
      id: `tl_${batchId}_${i}`,
      batchId,
      temperature: Math.round(temp * 10) / 10,
      recordedAt: time.toISOString().slice(0, 19).replace('T', ' '),
      location: i < 12 ? '市疾控中心冷库' : '冷链运输车',
      status,
      operator: '王师傅',
    });
  }
  return logs;
};

export const mockFlowRecords: FlowRecord[] = [
  {
    id: 'fr001', batchId: 'vb001', fromLocation: '国药集团北京生物', toLocation: '北京市疾控中心冷库',
    pointId: '', pointName: '', quantity: 5000, shippedAt: '2026-01-20 06:00:00', arrivedAt: '2026-01-20 14:30:00',
    operator: '张物流', status: 'arrived',
  },
  {
    id: 'fr002', batchId: 'vb001', fromLocation: '北京市疾控中心冷库', toLocation: '朝阳区第一接种点',
    pointId: 'vp001', pointName: '朝阳区第一接种点', quantity: 1200, shippedAt: '2026-01-22 08:00:00', arrivedAt: '2026-01-22 11:00:00',
    operator: '李物流', status: 'arrived',
  },
  {
    id: 'fr003', batchId: 'vb001', fromLocation: '北京市疾控中心冷库', toLocation: '海淀区社区卫生中心',
    pointId: 'vp002', pointName: '海淀区社区卫生中心', quantity: 1000, shippedAt: '2026-01-22 09:30:00', arrivedAt: '2026-01-22 13:00:00',
    operator: '李物流', status: 'arrived',
  },
  {
    id: 'fr004', batchId: 'vb001', fromLocation: '北京市疾控中心冷库', toLocation: '西城区妇幼保健院',
    pointId: 'vp003', pointName: '西城区妇幼保健院', quantity: 1000, shippedAt: '2026-01-25 07:00:00', arrivedAt: '2026-01-25 10:30:00',
    operator: '王物流', status: 'arrived',
  },
  {
    id: 'fr005', batchId: 'vb007', fromLocation: '上海复星医药', toLocation: '北京市疾控中心冷库',
    pointId: '', pointName: '', quantity: 2500, shippedAt: '2026-04-18 05:00:00', arrivedAt: '2026-04-19 18:00:00',
    operator: '赵物流', status: 'arrived',
  },
  {
    id: 'fr006', batchId: 'vb007', fromLocation: '北京市疾控中心冷库', toLocation: '东城区预防接种门诊',
    pointId: 'vp004', pointName: '东城区预防接种门诊', quantity: 800, shippedAt: '2026-04-22 08:00:00', arrivedAt: '2026-04-22 11:30:00',
    operator: '孙物流', status: 'arrived',
  },
  {
    id: 'fr007', batchId: 'vb007', fromLocation: '北京市疾控中心冷库', toLocation: '丰台区疾控中心',
    pointId: 'vp005', pointName: '丰台区疾控中心', quantity: 700, shippedAt: '2026-04-23 09:00:00',
    operator: '孙物流', status: 'in_transit',
  },
];

export const mockRecallOrders: RecallOrder[] = [
  {
    id: 'ro001',
    batchId: 'vb007',
    batchNo: 'CV202604078',
    vaccineName: '新冠疫苗（mRNA）',
    reason: '检测发现部分样品纯度不达标，存在安全隐患',
    level: 'level1',
    status: 'processing',
    initiatedAt: '2026-06-15 10:00:00',
    affectedPoints: 2,
    totalQuantity: 1500,
    sealedQuantity: 800,
    confirmations: [
      { id: 'rc001', recallId: 'ro001', pointId: 'vp004', pointName: '东城区预防接种门诊', sealedQuantity: 800, confirmedAt: '2026-06-15 14:30:00', operator: '赵医生', status: 'confirmed', remark: '已全部封存' },
      { id: 'rc002', recallId: 'ro001', pointId: 'vp005', pointName: '丰台区疾控中心', sealedQuantity: 0, confirmedAt: '', operator: '', status: 'pending' },
    ],
  },
];

export const generateTimeSlots = (): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  const dates: string[] = [];
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    dates.push(d.toISOString().slice(0, 10));
  }
  const timeRanges = [
    ['08:00', '09:00'], ['09:00', '10:00'], ['10:00', '11:00'],
    ['14:00', '15:00'], ['15:00', '16:00'], ['16:00', '17:00'],
  ];
  const vaccines = ['新冠疫苗（灭活）', '流感疫苗', 'HPV九价疫苗', '百白破疫苗'];
  let idx = 0;
  mockVaccinePoints.slice(0, 3).forEach((point) => {
    dates.forEach((date) => {
      timeRanges.forEach(([start, end], ti) => {
        const capacity = 20;
        const booked = Math.floor(Math.random() * (capacity + 1));
        slots.push({
          id: `ts_${idx++}`,
          pointId: point.id,
          pointName: point.name,
          date,
          startTime: start,
          endTime: end,
          capacity,
          booked,
          vaccineName: vaccines[ti % vaccines.length],
          status: booked === 0 ? 'available' : booked >= capacity ? 'full' : 'partial',
        });
      });
    });
  });
  return slots;
};

export const mockAppointments: Appointment[] = [
  {
    id: 'ap001', slotId: 'ts_0', pointName: '朝阳区第一接种点', date: '2026-06-18', time: '08:00-09:00',
    recipientName: '张三', idCard: '110101199001011234', phone: '13800138001',
    vaccineName: '新冠疫苗（灭活）', doseNumber: 1, totalDoses: 3,
    createdAt: '2026-06-10 09:00:00', status: 'booked', occupancyBlockId: 'ob001',
  },
  {
    id: 'ap002', slotId: 'ts_6', pointName: '朝阳区第一接种点', date: '2026-06-19', time: '08:00-09:00',
    recipientName: '张三', idCard: '110101199001011234', phone: '13800138001',
    vaccineName: '新冠疫苗（灭活）', doseNumber: 2, totalDoses: 3,
    createdAt: '2026-06-10 09:00:00', status: 'booked', occupancyBlockId: 'ob001',
  },
  {
    id: 'ap003', slotId: 'ts_12', pointName: '朝阳区第一接种点', date: '2026-06-20', time: '08:00-09:00',
    recipientName: '张三', idCard: '110101199001011234', phone: '13800138001',
    vaccineName: '新冠疫苗（灭活）', doseNumber: 3, totalDoses: 3,
    createdAt: '2026-06-10 09:00:00', status: 'booked', occupancyBlockId: 'ob001',
  },
  {
    id: 'ap004', slotId: 'ts_1', pointName: '朝阳区第一接种点', date: '2026-06-18', time: '09:00-10:00',
    recipientName: '李四', idCard: '110101199205054321', phone: '13800138002',
    vaccineName: '流感疫苗', doseNumber: 1, totalDoses: 1,
    createdAt: '2026-06-12 14:00:00', status: 'booked',
  },
  {
    id: 'ap005', slotId: 'ts_36', pointName: '海淀区社区卫生中心', date: '2026-06-18', time: '08:00-09:00',
    recipientName: '王五', idCard: '110101198812127890', phone: '13800138003',
    vaccineName: 'HPV九价疫苗', doseNumber: 1, totalDoses: 3,
    createdAt: '2026-06-08 10:00:00', status: 'booked', occupancyBlockId: 'ob002',
  },
  {
    id: 'ap006', slotId: 'ts_42', pointName: '海淀区社区卫生中心', date: '2026-06-19', time: '08:00-09:00',
    recipientName: '王五', idCard: '110101198812127890', phone: '13800138003',
    vaccineName: 'HPV九价疫苗', doseNumber: 2, totalDoses: 3,
    createdAt: '2026-06-08 10:00:00', status: 'booked', occupancyBlockId: 'ob002',
  },
  {
    id: 'ap007', slotId: 'ts_48', pointName: '海淀区社区卫生中心', date: '2026-06-20', time: '08:00-09:00',
    recipientName: '王五', idCard: '110101198812127890', phone: '13800138003',
    vaccineName: 'HPV九价疫苗', doseNumber: 3, totalDoses: 3,
    createdAt: '2026-06-08 10:00:00', status: 'booked', occupancyBlockId: 'ob002',
  },
];

export const mockOccupancyBlocks: OccupancyBlock[] = [
  {
    id: 'ob001',
    recipientIdCard: '110101199001011234',
    recipientName: '张三',
    phone: '13800138001',
    appointmentIds: ['ap001', 'ap002', 'ap003'],
    appointments: mockAppointments.filter(a => ['ap001', 'ap002', 'ap003'].includes(a.id)),
    startDate: '2026-06-18',
    endDate: '2026-06-20',
    vaccineName: '新冠疫苗（灭活）',
    totalDoses: 3,
    isMerged: true,
    status: 'active',
    mergedAt: '2026-06-10 09:00:00',
  },
  {
    id: 'ob002',
    recipientIdCard: '110101198812127890',
    recipientName: '王五',
    phone: '13800138003',
    appointmentIds: ['ap005', 'ap006', 'ap007'],
    appointments: mockAppointments.filter(a => ['ap005', 'ap006', 'ap007'].includes(a.id)),
    startDate: '2026-06-18',
    endDate: '2026-06-20',
    vaccineName: 'HPV九价疫苗',
    totalDoses: 3,
    isMerged: true,
    status: 'active',
    mergedAt: '2026-06-08 10:00:00',
  },
];

export const mockAlerts: AlertItem[] = [
  {
    id: 'al001', type: 'recall', title: '紧急召回通知',
    message: '批号 CV202604078 新冠疫苗（mRNA）需立即召回，请相关接种点配合封存',
    severity: 'danger', timestamp: '2026-06-15 10:00:00', read: false, relatedId: 'ro001',
  },
  {
    id: 'al002', type: 'temperature', title: '冷链温度异常',
    message: '批号 CV202601001 运输途中温度达到 9.2℃，超出上限',
    severity: 'warning', timestamp: '2026-06-17 23:15:00', read: false, relatedId: 'vb001',
  },
  {
    id: 'al003', type: 'expiry', title: '疫苗临近效期',
    message: '批号 FLU202512008 流感疫苗将在 13 天后过期，请优先使用',
    severity: 'warning', timestamp: '2026-06-17 08:00:00', read: true, relatedId: 'vb003',
  },
  {
    id: 'al004', type: 'system', title: '系统更新提示',
    message: '系统已升级至 v2.3.0，新增占用合并拆分功能',
    severity: 'info', timestamp: '2026-06-16 20:00:00', read: true,
  },
];
