import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages
import Home from './pages/Home/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ContentDetail from './pages/ContentDetail/ContentDetail';
import Subscribe from './pages/Subscribe/Subscribe';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentCancel from './pages/PaymentCancel';
import CreatorDashboard from './pages/CreatorDashboard/CreatorDashboard';
import SubscriberDashboard from './pages/SubscriberDashboard/SubscriberDashboard';
import CreatorProfile from './pages/CreatorProfile/CreatorProfile';
import Profile from './pages/Profile/Profile';
import Creators from './pages/Creators/Creators';
import AdminDashboard from './pages/AdminDashboard/AdminDashboard';
import AdminUsers from './pages/AdminDashboard/AdminUsers';
import AdminContent from './pages/AdminDashboard/AdminContent';
import AdminSubscriptions from './pages/AdminDashboard/AdminSubscriptions';
import NotFound from './pages/NotFound';

import Navbar from './components/common/Navbar/Navbar';
import { AuthContext } from './context/AuthContext';

function AppLayout() {
  const { isLoading } = useContext(AuthContext);
  if (isLoading) return <div className="loading-screen">Loading...</div>;

  return (
    <>
      <Navbar />
      <div className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/content/:id" element={<ContentDetail />} />
          <Route path="/creator/:id" element={<CreatorProfile />} />
          <Route path="/creators" element={<Creators />} />

          {/* Authenticated routes */}
          <Route element={<ProtectedRoute allowedRoles={['subscriber', 'creator', 'admin']} />}>
            <Route path="/subscribe/:creatorId" element={<Subscribe />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/payment/success" element={<PaymentSuccess />} />
            <Route path="/payment/cancel" element={<PaymentCancel />} />
          </Route>

          {/* Role specific dashes */}
          <Route element={<ProtectedRoute allowedRoles={['creator']} />}>
            <Route path="/dashboard/creator" element={<CreatorDashboard />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['subscriber']} />}>
            <Route path="/dashboard/user" element={<SubscriberDashboard />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/content" element={<AdminContent />} />
            <Route path="/admin/subscriptions" element={<AdminSubscriptions />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
