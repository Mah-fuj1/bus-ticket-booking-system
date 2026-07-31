import { Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Sidebar from './Sidebar';
import { useAuth } from '../contexts/AuthContext';
import { useState, useEffect } from 'react';
import api from '../services/api';

export default function AppLayout() {
  const { user } = useAuth();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (user && ['super_admin', 'admin'].includes(user.role)) {
      api.get('/cancellations?status=pending').then(r => {
        setPendingCount(r.data?.total || r.data?.data?.length || 0);
      }).catch(() => {});
    }
  }, [user]);

  return (
    <div className="app-layout">
      <Sidebar pendingCount={pendingCount} />
      <div className="main-content">
        <div className="page-body">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
