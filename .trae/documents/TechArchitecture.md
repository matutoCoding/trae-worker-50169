## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React 18 + TypeScript"]
        B["React Router (路由)"]
        C["Zustand (状态管理)"]
        D["Tailwind CSS (样式)"]
        E["Lucide React (图标)"]
    end
    
    subgraph "数据层"
        F["Mock 数据层"]
        G["TypeScript 类型定义"]
    end
    
    subgraph "业务模块"
        H["疫苗批次模块"]
        I["流向召回模块"]
        J["接种排期模块"]
        K["占用合并拆分模块"]
    end
    
    A --> B
    A --> C
    A --> D
    A --> E
    H --> F
    I --> F
    J --> F
    K --> F
    H --> G
    I --> G
    J --> G
    K --> G
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite
- **路由管理**：react-router-dom
- **状态管理**：zustand
- **样式方案**：tailwindcss@3
- **图标库**：lucide-react
- **图表方案**：纯CSS/SVG实现（无需额外图表库）
- **后端**：使用 Mock 数据，纯前端实现

## 3. 路由定义

| 路由 | 页面用途 |
|-------|---------|
| / | 首页 - 数据概览仪表盘 |
| /batches | 疫苗批次列表 |
| /batches/:id | 批次详情（含温度记录、流向） |
| /batches/register | 新增批次登记 |
| /recall | 流向召回首页 |
| /recall/trace/:batchNo | 批次流向追踪 |
| /recall/initiate | 发起召回通知 |
| /schedule | 接种排期日历 |
| /schedule/slots | 接种时段管理 |
| /occupancy | 占用合并拆分管理 |
| /occupancy/view | 占用时间轴视图 |

## 4. 数据模型

### 4.1 数据模型ER图

```mermaid
erDiagram
    VACCINE_BATCH ||--o{ TEMPERATURE_LOG : "has"
    VACCINE_BATCH ||--o{ FLOW_RECORD : "has"
    VACCINE_BATCH ||--o{ RECALL_ORDER : "may have"
    RECALL_ORDER ||--o{ RECALL_CONFIRM : "has"
    VACCINATION_POINT ||--o{ FLOW_RECORD : "receives"
    VACCINATION_POINT ||--o{ TIME_SLOT : "has"
    TIME_SLOT ||--o{ APPOINTMENT : "has"
    APPOINTMENT ||--o{ OCCUPANCY_BLOCK : "may belong to"
    
    VACCINE_BATCH {
        string id PK
        string batchNo
        string vaccineName
        string manufacturer
        date productionDate
        date expiryDate
        int totalQuantity
        string status
        datetime createdAt
    }
    
    TEMPERATURE_LOG {
        string id PK
        string batchId FK
        float temperature
        datetime recordedAt
        string location
        string status
    }
    
    FLOW_RECORD {
        string id PK
        string batchId FK
        string fromLocation
        string toLocation
        string pointId FK
        int quantity
        datetime shippedAt
        datetime arrivedAt
        string operator
    }
    
    RECALL_ORDER {
        string id PK
        string batchId FK
        string reason
        string level
        string status
        datetime initiatedAt
    }
    
    RECALL_CONFIRM {
        string id PK
        string recallId FK
        string pointId FK
        int sealedQuantity
        datetime confirmedAt
        string status
    }
    
    VACCINATION_POINT {
        string id PK
        string name
        string address
        string contact
        string phone
    }
    
    TIME_SLOT {
        string id PK
        string pointId FK
        date date
        time startTime
        time endTime
        int capacity
        int booked
        string status
    }
    
    APPOINTMENT {
        string id PK
        string slotId FK
        string recipientName
        string idCard
        string vaccineName
        int doseNumber
        datetime createdAt
        string status
    }
    
    OCCUPANCY_BLOCK {
        string id PK
        string recipientIdCard
        string mergedSlotIds
        date startDate
        date endDate
        boolean isMerged
        string status
    }
```

### 4.2 核心类型定义

```typescript
// 疫苗批次
interface VaccineBatch {
  id: string;
  batchNo: string;
  vaccineName: string;
  manufacturer: string;
  productionDate: string;
  expiryDate: string;
  totalQuantity: number;
  status: 'normal' | 'warning' | 'recalled' | 'expired';
  createdAt: string;
}

// 温度记录
interface TemperatureLog {
  id: string;
  batchId: string;
  temperature: number;
  recordedAt: string;
  location: string;
  status: 'normal' | 'high' | 'low';
}

// 流向记录
interface FlowRecord {
  id: string;
  batchId: string;
  fromLocation: string;
  toLocation: string;
  pointId: string;
  quantity: number;
  shippedAt: string;
  arrivedAt?: string;
  operator: string;
}

// 召回通知
interface RecallOrder {
  id: string;
  batchId: string;
  batchNo: string;
  reason: string;
  level: 'level1' | 'level2' | 'level3';
  status: 'pending' | 'processing' | 'completed';
  initiatedAt: string;
  affectedPoints: number;
  totalQuantity: number;
}

// 接种时段
interface TimeSlot {
  id: string;
  pointId: string;
  pointName: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  booked: number;
  status: 'available' | 'partial' | 'full';
}

// 预约
interface Appointment {
  id: string;
  slotId: string;
  recipientName: string;
  idCard: string;
  vaccineName: string;
  doseNumber: number;
  createdAt: string;
  status: 'booked' | 'completed' | 'cancelled';
  occupancyBlockId?: string;
}

// 占用块（合并时段）
interface OccupancyBlock {
  id: string;
  recipientIdCard: string;
  recipientName: string;
  appointmentIds: string[];
  startDate: string;
  endDate: string;
  isMerged: boolean;
  status: 'active' | 'split' | 'completed';
}
```
