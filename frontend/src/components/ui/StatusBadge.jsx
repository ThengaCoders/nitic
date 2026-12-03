import React from 'react';
import Badge from './Badge';

export default function StatusBadge({ status, size = 'sm' }) {
  if (!status) return null;

  const statusMap = {
    Published: { variant: 'green', label: 'Published' },
    Active: { variant: 'green', label: 'Active' },
    Ongoing: { variant: 'blue', label: 'Ongoing' },
    Draft: { variant: 'slate', label: 'Draft' },
    Completed: { variant: 'purple', label: 'Completed' },
    Cancelled: { variant: 'rose', label: 'Cancelled' },
    'Sold Out': { variant: 'amber', label: 'Sold Out' },
    Paid: { variant: 'green', label: 'Paid' },
    Pending: { variant: 'amber', label: 'Pending' },
    Refunded: { variant: 'rose', label: 'Refunded' },
    Failed: { variant: 'rose', label: 'Failed' },
    Invited: { variant: 'amber', label: 'Invited' }
  };

  const config = statusMap[status] || { variant: 'slate', label: status };

  return (
    <Badge variant={config.variant} size={size}>
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-75" />
      {config.label}
    </Badge>
  );
}
