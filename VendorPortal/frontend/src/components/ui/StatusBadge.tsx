import React from 'react';
import { Badge } from './Badge';
import { VendorStatus, RFQStatus, QuoteStatus, RFQVendorStatus } from '../../types';

interface StatusBadgeProps {
  status: VendorStatus | RFQStatus | QuoteStatus | RFQVendorStatus | string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className, size = 'md' }) => {
  switch (status) {
    // Vendor statuses
    case 'Active':
      return <Badge variant="success" size={size} className={className}><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>Active</Badge>;
    case 'Inactive':
      return <Badge variant="default" size={size} className={className}><span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>Inactive</Badge>;
    case 'Blacklisted':
      return <Badge variant="danger" size={size} className={className}><span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>Blacklisted</Badge>;

    // RFQ statuses
    case 'Draft':
      return <Badge variant="default" size={size} className={className}><span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>Draft</Badge>;
    case 'Sent':
      return <Badge variant="primary" size={size} className={className}><span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse"></span>Sent / Open</Badge>;
    case 'Closed':
      return <Badge variant="default" size={size} className={className}><span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>Closed</Badge>;
    case 'Awarded':
      return <Badge variant="purple" size={size} className={className}><span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>Awarded</Badge>;

    // Quote statuses
    case 'Submitted':
      return <Badge variant="info" size={size} className={className}><span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>Submitted</Badge>;
    case 'Shortlisted':
      return <Badge variant="warning" size={size} className={className}><span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>Shortlisted</Badge>;
    case 'Rejected':
      return <Badge variant="danger" size={size} className={className}><span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>Rejected</Badge>;

    // RFQVendor response statuses
    case 'Invited':
      return <Badge variant="default" size={size} className={className}>Invited</Badge>;
    case 'Viewed':
      return <Badge variant="primary" size={size} className={className}>Viewed</Badge>;
    case 'QuoteSubmitted':
      return <Badge variant="success" size={size} className={className}>Quote Submitted</Badge>;
    case 'Declined':
      return <Badge variant="danger" size={size} className={className}>Declined</Badge>;

    default:
      return <Badge variant="default" size={size} className={className}>{status}</Badge>;
  }
};
