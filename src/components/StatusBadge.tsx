import { ReactNode } from 'react';

interface StatusBadgeProps {
  status: 'normal' | 'warning' | 'danger' | 'info' | 'gray' | string;
  children: ReactNode;
}

const statusMap: Record<string, string> = {
  normal: 'badge-success',
  warning: 'badge-warning',
  danger: 'badge-danger',
  info: 'badge-info',
  gray: 'badge-gray',
  active: 'badge-success',
  processing: 'badge-warning',
  pending: 'badge-warning',
  completed: 'badge-success',
  recalled: 'badge-danger',
  expired: 'badge-gray',
  split: 'badge-warning',
  booked: 'badge-info',
  cancelled: 'badge-gray',
  available: 'badge-success',
  partial: 'badge-warning',
  full: 'badge-gray',
  in_transit: 'badge-warning',
  arrived: 'badge-success',
  confirmed: 'badge-success',
};

const StatusBadge = ({ status, children }: StatusBadgeProps) => {
  const className = statusMap[status] || 'badge-gray';
  return <span className={`badge ${className}`}>{children}</span>;
};

export default StatusBadge;
