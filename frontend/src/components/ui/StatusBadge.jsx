import React from 'react';
import Badge from './Badge';

export default function StatusBadge({ status, size = 'sm' }) {
  if (!status) return null;

  const statusMap = {
    Ongoing: { variant: 'green', label: 'Ongoing' },
    Upcoming: { variant: 'blue', label: 'Upcoming' },
    Expired: { variant: 'slate', label: 'Expired' },
    OPEN: { variant: 'green', label: 'OPEN' },
    Open: { variant: 'green', label: 'OPEN' },
    Closed: { variant: 'rose', label: 'Closed' },
    CLOSED: { variant: 'rose', label: 'Closed' },
    Published: { variant: 'blue', label: 'Published' },
    PUBLISHED: { variant: 'blue', label: 'Published' },
    Active: { variant: 'green', label: 'Active' },
    Draft: { variant: 'slate', label: 'Draft' },
    DRAFT: { variant: 'slate', label: 'Draft' },
    Completed: { variant: 'purple', label: 'Completed' },
    COMPLETED: { variant: 'purple', label: 'Completed' },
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
