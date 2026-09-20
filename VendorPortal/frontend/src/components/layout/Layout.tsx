import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export const Layout: React.FC = () => {
  const location = useLocation();

  const getPageHeaderInfo = () => {
    const path = location.pathname;
    if (path === '/') {
      return {
        title: 'Procurement Dashboard',
        subtitle: 'Overview of component requests, quotes & active vendors for Ammonia Unit',
      };
    }
    if (path.startsWith('/vendors')) {
      return {
        title: 'Industrial Vendors & Suppliers',
        subtitle: 'Manage onboarded suppliers for gaskets, valves, fasteners & piping spares',
      };
    }
    if (path.startsWith('/rfq')) {
      return {
        title: 'Requests for Quotation (RFQ)',
        subtitle: 'Create plant replacement inquiries, send to vendors, and review bids',
      };
    }
    if (path.startsWith('/quotes')) {
      return {
        title: 'Vendor Quote Repository',
        subtitle: 'All received pricing quotes with comparison and award capabilities',
      };
    }
    return {
      title: 'Vendor Portal',
      subtitle: 'Ammonia Manufacturing Plant Spares & Procurement',
    };
  };

  const { title, subtitle } = getPageHeaderInfo();

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header title={title} subtitle={subtitle} />
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
