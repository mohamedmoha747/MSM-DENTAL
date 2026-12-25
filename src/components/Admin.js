'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import AdminAwards from './admin/AdminAwards';
import AdminSurgeries from './admin/AdminSurgeries';
import AdminSiteContent from './admin/AdminSiteContent';
import AdminReviews from './admin/AdminReviews';
import AdminMobileDashboard from './admin/AdminMobileDashboard';

const Admin = () => {
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({
    totalAppointments: 0,
    todayAppointments: 0,
    pendingAppointments: 0,
    completedAppointments: 0,
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [adminMenu, setAdminMenu] = useState('appointments');
  const [resultCount, setResultCount] = useState(0);
  const [mobileDraft, setMobileDraft] = useState({ from: '', to: '', status: 'All' });
  const [mobileApplied, setMobileApplied] = useState({ from: '', to: '', status: 'All' });
  const [mobileSort, setMobileSort] = useState('latest');
  const [openAppointmentId, setOpenAppointmentId] = useState(null);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [branchFilter, setBranchFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  // Booking modal states
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingFormData, setBookingFormData] = useState({
    name: '',
    phone: '',
    email: '',
    branch: 'Adirampattinam',
    doctor: 'sameer',
    date: '',
    time: '',
    notes: '',
  });
  const [bookingAvailableSlots, setBookingAvailableSlots] = useState([]);
  const [bookingSlotsLoading, setBookingSlotsLoading] = useState(false);
  const [bookingSlotsError, setBookingSlotsError] = useState('');
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingMessageType, setBookingMessageType] = useState('success');

  // Notes modal states
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);
  const [notesText, setNotesText] = useState('');

  const handleLogin = () => {
    const validEmail = 'msm@dentalclinic.com';
    const validPassword = 'msm17986655@';

    if (email.trim().toLowerCase() === validEmail && password.trim() === validPassword) {
      setAuthenticated(true);
      setErrorMessage('');
      fetchAppointments(1);
      fetchDashboardStats();
    } else {
      setErrorMessage('Invalid email or password.');
    }
  };

  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get(
        `/api/appointments/stats/dashboard`
      );
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const buildQueryParams = (page = 1, overrides = {}) => {
    const params = new URLSearchParams();
    const pageLimit = overrides.limit ?? limit;
    const search = overrides.searchQuery ?? searchQuery;
    const status = overrides.statusFilter ?? statusFilter;
    const branch = overrides.branchFilter ?? branchFilter;
    const dates = overrides.dateFilter ?? dateFilter;
    const startDate = overrides.customStartDate ?? customStartDate;
    const endDate = overrides.customEndDate ?? customEndDate;

    params.append('page', page);
    params.append('limit', pageLimit);

    if (search.trim()) {
      params.append('search', search);
    }

    if (status !== 'All') {
      params.append('status', status);
    }

    if (branch !== 'All') {
      params.append('branch', branch);
    }

    if (dates === 'today') {
      const today = new Date().toISOString().split('T')[0];
      params.append('startDate', today);
      params.append('endDate', today);
    } else if (dates === 'week') {
      const today = new Date();
      const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
      params.append('startDate', weekStart.toISOString().split('T')[0]);
      params.append('endDate', new Date().toISOString().split('T')[0]);
    } else if (dates === 'custom') {
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
    }

    return params.toString();
  };

  const fetchAppointments = async (page = 1, overrides = {}) => {
    setLoading(true);
    try {
      const queryString = buildQueryParams(page, overrides);
      const response = await axios.get(
        `/api/appointments?${queryString}`
      );
      setAppointments(Array.isArray(response.data.appointments) ? response.data.appointments : []);
      setTotalPages(response.data.pagination?.pages || 1);
      setResultCount(response.data.pagination?.total || 0);
      setCurrentPage(page);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      alert('Error fetching appointments');
    }
    setLoading(false);
  };

  const deleteAppointment = async (id) => {
    if (window.confirm('Are you sure you want to delete this appointment?')) {
      try {
        await axios.delete(`/api/appointments/${id}`);
        alert('✅ Appointment deleted');
        fetchAppointments(1);
        fetchDashboardStats();
      } catch (error) {
        console.error('Error deleting appointment:', error);
        alert('❌ Error deleting appointment');
      }
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await axios.put(
        `/api/appointments/${id}/status`,
        { status: newStatus }
      );
      fetchAppointments(currentPage);
      fetchDashboardStats();
      alert(`✅ Status updated to ${newStatus}`);
    } catch (error) {
      console.error('Error updating status:', error);
      alert('❌ Error updating status');
    }
  };

  const openNotesModal = (appointment) => {
    setSelectedAppointmentId(appointment._id);
    setNotesText(appointment.notes || '');
    setShowNotesModal(true);
  };

  const saveNotes = async () => {
    try {
      await axios.put(
        `/api/appointments/${selectedAppointmentId}/notes`,
        { notes: notesText }
      );
      alert('✅ Notes saved');
      setShowNotesModal(false);
      fetchAppointments(currentPage);
    } catch (error) {
      console.error('Error saving notes:', error);
      alert('❌ Error saving notes');
    }
  };

  const exportToCSV = () => {
    if (appointments.length === 0) {
      alert('No appointments to export');
      return;
    }

    const headers = ['Name', 'Phone', 'Email', 'Branch', 'Date', 'Status', 'Notes', 'Message'];
    const rows = appointments.map((apt) => [
      apt.name,
      apt.phone,
      apt.email,
      apt.branch || '',
      new Date(apt.date).toLocaleDateString(),
      apt.status,
      apt.notes || '',
      apt.message,
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach((row) => {
      csvContent += row.map((cell) => `"${cell}"`).join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `appointments_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleApplyFilters = () => {
    setCurrentPage(1);
    fetchAppointments(1);
    fetchDashboardStats();
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setBranchFilter('All');
    setDateFilter('all');
    setCustomStartDate('');
    setCustomEndDate('');
    setCurrentPage(1);
    fetchAppointments(1);
  };

  const runMobileQuery = (next) => {
    const nextDateFilter = next.from || next.to ? 'custom' : 'all';
    setMobileApplied(next);
    setMobileDraft(next);
    setStatusFilter(next.status);
    setCustomStartDate(next.from);
    setCustomEndDate(next.to);
    setDateFilter(nextDateFilter);
    setSearchQuery('');
    setBranchFilter('All');
    setCurrentPage(1);
    fetchAppointments(1, {
      statusFilter: next.status,
      branchFilter: 'All',
      searchQuery: '',
      dateFilter: nextDateFilter,
      customStartDate: next.from,
      customEndDate: next.to,
    });
  };

  useEffect(() => {
    console.log('Admin dashboard rendered');
  }, []);

  useEffect(() => {
    if (showBookingModal) {
      console.log('Book Appointment button rendered');
    }
  }, [showBookingModal]);

  const fetchBookingSlots = async () => {
    const { date, branch, doctor } = bookingFormData;

    if (!date || !branch || !doctor) {
      setBookingAvailableSlots([]);
      setBookingSlotsError('');
      return;
    }

    setBookingSlotsLoading(true);
    setBookingSlotsError('');

    try {
      const response = await axios.get(`/api/available-slots`, {
        params: { date, branch, doctor },
      });

      const apiSlots = response.data.slots || [];
      setBookingAvailableSlots(apiSlots);

      if (bookingFormData.time && !apiSlots.includes(bookingFormData.time)) {
        setBookingFormData((prev) => ({ ...prev, time: '' }));
      }
    } catch (error) {
      console.error('Error fetching booking slots:', error);
      setBookingAvailableSlots([]);
      setBookingSlotsError(error.response?.data?.message || 'Unable to load available slots');
    } finally {
      setBookingSlotsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookingSlots();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingFormData.date, bookingFormData.branch, bookingFormData.doctor]);

  const handleResetBookingForm = () => {
    setBookingFormData({
      name: '',
      phone: '',
      email: '',
      branch: 'Adirampattinam',
      doctor: 'sameer',
      date: '',
      time: '',
      notes: '',
    });
    setBookingAvailableSlots([]);
    setBookingSlotsError('');
    setBookingMessage('');
    setBookingMessageType('success');
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    if (!bookingFormData.name || !bookingFormData.phone || !bookingFormData.email || !bookingFormData.date || !bookingFormData.branch || !bookingFormData.doctor || !bookingFormData.time) {
      setBookingMessageType('error');
      setBookingMessage('Please fill in all required fields and select an available time slot.');
      return;
    }

    if (!bookingAvailableSlots.includes(bookingFormData.time)) {
      setBookingMessageType('error');
      setBookingMessage('This slot is already booked or unavailable. Please choose another time.');
      return;
    }

    setBookingMessage('');
    setBookingMessageType('success');
    setLoading(true);

    try {
      console.log('Button clicked');
      await axios.post(`/api/appointments`, bookingFormData);
      setBookingMessageType('success');
      setBookingMessage('Appointment booked successfully.');
      setShowBookingModal(false);
      handleResetBookingForm();
      fetchAppointments(1);
      fetchDashboardStats();
    } catch (error) {
      console.error('Error booking appointment:', error);
      setBookingMessageType('error');
      setBookingMessage(error.response?.data?.message || 'Unable to create appointment.');
    } finally {
      setLoading(false);
    }
  };

  console.log('Book Appointment button rendered');

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-2xl bg-white border border-slate-200 shadow-2xl rounded-3xl overflow-hidden"
        >
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="hidden md:block bg-gradient-to-br from-sky-500 via-indigo-600 to-violet-700 p-10 text-white">
              <div className="flex h-full flex-col justify-center gap-6">
                <div>
                  <h2 className="text-4xl font-semibold">Admin Portal</h2>
                  <p className="mt-4 text-sm text-slate-200 leading-7">
                    Secure access for staff only. Use your admin email and password to manage appointments and dashboard insights.
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="rounded-3xl bg-white/10 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Dashboard</p>
                    <p className="mt-2 text-xl font-semibold">Appointments</p>
                  </div>
                  <div className="rounded-3xl bg-white/10 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Reports</p>
                    <p className="mt-2 text-xl font-semibold">Export & Manage</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-8 md:p-12 bg-white">
              <div className="mb-8">
                <p className="text-sm uppercase tracking-[0.25em] text-sky-500">Admin Login</p>
                <h1 className="mt-4 text-3xl sm:text-4xl font-bold text-slate-900">Welcome back</h1>
                <p className="mt-3 text-sm text-slate-500">
                  Sign in with your admin credentials to continue.
                </p>
              </div>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Email address</label>
                  <input
                    type="email"
                    placeholder="admin@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/20 transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                      className="w-full rounded-2xl border border-slate-700 bg-slate-950/90 px-4 py-3 pr-12 text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/20 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200"
                    >
                      {showPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>
                {errorMessage && (
                  <p className="text-sm text-rose-400">{errorMessage}</p>
                )}
                <button
                  onClick={handleLogin}
                  className="w-full rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:scale-[1.01]"
                >
                  Sign in securely
                </button>
                
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 bg-white pb-0 md:pb-12">
      <AdminMobileDashboard
        stats={stats}
        adminMenu={adminMenu}
        setAdminMenu={setAdminMenu}
        onRefresh={() => {
          fetchAppointments(currentPage);
          fetchDashboardStats();
        }}
        onBook={() => setShowBookingModal(true)}
        onExport={exportToCSV}
        onLogout={() => {
          setAuthenticated(false);
          setPassword('');
          setAppointments([]);
        }}
        appointments={appointments}
        loading={loading}
        resultCount={resultCount}
        draft={mobileDraft}
        setDraft={setMobileDraft}
        applied={mobileApplied}
        onApply={() => runMobileQuery(mobileDraft)}
        onReset={() => runMobileQuery({ from: '', to: '', status: 'All' })}
        onRemoveStatus={() => runMobileQuery({ ...mobileApplied, status: 'All' })}
        onRemoveDates={() => runMobileQuery({ ...mobileApplied, from: '', to: '' })}
        sortOrder={mobileSort}
        setSortOrder={setMobileSort}
        openId={openAppointmentId}
        setOpenId={setOpenAppointmentId}
        onStatus={updateStatus}
        onDelete={deleteAppointment}
        onNotes={openNotesModal}
        currentPage={currentPage}
        totalPages={totalPages}
        onPage={(page) => fetchAppointments(page)}
      />
      <div className="hidden px-4 md:block">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4"
        >
          <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 dark:from-blue-400 dark:to-blue-300 bg-clip-text text-transparent">
            🏥 Admin Dashboard
          </h2>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
            {adminMenu === 'appointments' && (
            <>
            <button
              onClick={() => {
                fetchAppointments(1);
                fetchDashboardStats();
              }}
              className="border-2 border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400 px-4 md:px-6 py-2 rounded-lg font-semibold hover:bg-blue-600 hover:text-white dark:hover:bg-blue-400 dark:hover:text-slate-900 transition-all text-sm md:text-base"
            >
              🔄 Refresh
            </button>
            <button
              onClick={() => {
                setShowBookingModal(true);
              }}
              className="border-2 border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400 px-4 md:px-6 py-2 rounded-lg font-semibold hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-400 dark:hover:text-slate-900 transition-all text-sm md:text-base"
            >
              Book Appointment
            </button>
            <button
              onClick={exportToCSV}
              className="border-2 border-green-600 text-green-600 dark:text-green-400 dark:border-green-400 px-4 md:px-6 py-2 rounded-lg font-semibold hover:bg-green-600 hover:text-white dark:hover:bg-green-400 dark:hover:text-slate-900 transition-all text-sm md:text-base"
            >
              📥 Export CSV
            </button>
            </>
            )}
            <button
              onClick={() => {
                setAuthenticated(false);
                setPassword('');
                setAppointments([]);
              }}
              className="border-2 border-red-600 text-red-600 dark:border-red-400 px-4 md:px-6 py-2 rounded-lg font-semibold hover:bg-red-600 hover:text-white dark:hover:bg-red-400 dark:hover:text-slate-900 transition-all text-sm md:text-base"
            >
              🚪 Logout
            </button>
          </div>
        </motion.div>

        <div className="flex flex-wrap gap-2 mb-6">
          <button
            type="button"
            onClick={() => setAdminMenu('appointments')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm ${adminMenu === 'appointments' ? 'bg-blue-600 text-white' : 'border-2 border-blue-600 text-blue-600'}`}
          >
            Appointments
          </button>
          <button
            type="button"
            onClick={() => setAdminMenu('awards')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm ${adminMenu === 'awards' ? 'bg-blue-600 text-white' : 'border-2 border-blue-600 text-blue-600'}`}
          >
            Awards
          </button>
          <button
            type="button"
            onClick={() => setAdminMenu('surgeries')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm ${adminMenu === 'surgeries' ? 'bg-blue-600 text-white' : 'border-2 border-blue-600 text-blue-600'}`}
          >
            Our Surgeries
          </button>
          <button
            type="button"
            onClick={() => setAdminMenu('website')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm ${adminMenu === 'website' ? 'bg-blue-600 text-white' : 'border-2 border-blue-600 text-blue-600'}`}
          >
            Website
          </button>
          <button
            type="button"
            onClick={() => setAdminMenu('reviews')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm ${adminMenu === 'reviews' ? 'bg-blue-600 text-white' : 'border-2 border-blue-600 text-blue-600'}`}
          >
            Reviews
          </button>
        </div>

        {adminMenu === 'awards' && <AdminAwards />}
        {adminMenu === 'surgeries' && <AdminSurgeries />}
        {adminMenu === 'website' && <AdminSiteContent />}
        {adminMenu === 'reviews' && <AdminReviews />}

        <div className={adminMenu !== 'appointments' ? 'hidden' : undefined}>
        {/* Dashboard Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 rounded-lg p-6 border-l-4 border-blue-600">
            <p className="text-gray-600 dark:text-gray-300 text-sm font-semibold">
              Total Appointments
            </p>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-2">
              {stats.totalAppointments}
            </p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-800 rounded-lg p-6 border-l-4 border-green-600">
            <p className="text-gray-600 dark:text-gray-300 text-sm font-semibold">
              Today's Appointments
            </p>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">
              {stats.todayAppointments}
            </p>
          </div>
          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-900 dark:to-yellow-800 rounded-lg p-6 border-l-4 border-yellow-600">
            <p className="text-gray-600 dark:text-gray-300 text-sm font-semibold">
              Pending Appointments
            </p>
            <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400 mt-2">
              {stats.pendingAppointments}
            </p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900 dark:to-purple-800 rounded-lg p-6 border-l-4 border-purple-600">
            <p className="text-gray-600 dark:text-gray-300 text-sm font-semibold">
              Completed Appointments
            </p>
            <p className="text-3xl font-bold text-purple-600 dark:text-purple-400 mt-2">
              {stats.completedAppointments}
            </p>
          </div>
        </motion.div>

        {/* Filters Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-hover p-6 mb-6"
        >
          <h3 className="text-xl font-bold mb-4 dark:text-white">🔍 Filters & Search</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-semibold mb-2 dark:text-gray-300">
                Search (Name/Phone)
              </label>
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full p-2 border-2 border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors text-sm"
              />
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-semibold mb-2 dark:text-gray-300">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full p-2 border-2 border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors text-sm"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            {/* Branch Filter */}
            <div>
              <label className="block text-sm font-semibold mb-2 dark:text-gray-300">
                Branch
              </label>
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="w-full p-2 border-2 border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors text-sm"
              >
                <option value="All">All Branches</option>
                <option value="Pattukkottai">Pattukkottai</option>
                <option value="Adirampattinam">Adirampattinam</option>
              </select>
            </div>

            {/* Date Filter */}
            <div>
              <label className="block text-sm font-semibold mb-2 dark:text-gray-300">
                Date Range
              </label>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full p-2 border-2 border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors text-sm"
              >
                <option value="all">All Dates</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>

            {/* Limit */}
            <div>
              <label className="block text-sm font-semibold mb-2 dark:text-gray-300">
                Records Per Page
              </label>
              <select
                value={limit}
                onChange={(e) => setLimit(parseInt(e.target.value))}
                className="w-full p-2 border-2 border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors text-sm"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>

          {/* Custom Date Range */}
          {dateFilter === 'custom' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">
                  Start Date
                </label>
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="w-full p-2 border-2 border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 dark:text-gray-300">
                  End Date
                </label>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="w-full p-2 border-2 border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors text-sm"
                />
              </div>
            </div>
          )}

          {/* Filter Buttons */}
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={handleApplyFilters}
              className="gradient-btn px-6 py-2 text-sm font-semibold"
            >
              ✅ Apply Filters
            </button>
            <button
              onClick={handleClearFilters}
              className="border-2 border-gray-400 text-gray-600 dark:text-gray-300 dark:border-gray-600 px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 dark:hover:bg-slate-700 transition-all text-sm"
            >
              🔄 Clear All
            </button>
          </div>
        </motion.div>

        {/* Content Area */}
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="card-hover text-center py-12"
          >
            <p className="text-xl font-semibold">⏳ Loading appointments...</p>
          </motion.div>
        ) : appointments.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="card-hover text-center py-12"
          >
            <p className="text-xl font-semibold text-gray-600 dark:text-gray-400">
              ℹ️ No appointments found
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="card-hover overflow-x-auto"
          >
            <table className="w-full min-w-[1000px]">
              <thead>
                <tr className="bg-gradient-to-r from-blue-600 to-blue-500 dark:from-blue-900 dark:to-blue-800 text-white">
                  <th className="py-4 px-4 text-left font-semibold">Name</th>
                  <th className="py-4 px-4 text-left font-semibold">Phone</th>
                  <th className="py-4 px-4 text-left font-semibold">Email</th>
                  <th className="py-4 px-4 text-left font-semibold">Branch</th>
                  <th className="py-4 px-4 text-left font-semibold">Date</th>
                  <th className="py-4 px-4 text-left font-semibold">Status</th>
                  <th className="py-4 px-4 text-left font-semibold">Message</th>
                  <th className="py-4 px-4 text-center font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appointment) => (
                  <motion.tr
                    key={appointment._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-gray-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    <td className="py-4 px-4 font-semibold text-sm md:text-base dark:text-gray-100">
                      {appointment.name}
                    </td>
                    <td className="py-4 px-4 text-sm md:text-base">
                      <a
                        href={`tel:${appointment.phone}`}
                        className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                      >
                        {appointment.phone}
                      </a>
                    </td>
                    <td className="py-4 px-4 text-sm md:text-base">
                      <a
                        href={`mailto:${appointment.email}`}
                        className="text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {appointment.email}
                      </a>
                    </td>
                    <td className="py-4 px-4 text-sm md:text-base dark:text-gray-100">
                      <span className={`px-3 py-1 rounded-full font-semibold text-white text-xs md:text-sm ${
                        appointment.branch === 'Pattukkottai'
                          ? 'bg-blue-500'
                          : 'bg-purple-500'
                      }`}>
                        {appointment.branch}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm md:text-base dark:text-gray-100">
                      {new Date(appointment.date).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4 text-sm">
                      <select
                        value={appointment.status}
                        onChange={(e) => updateStatus(appointment._id, e.target.value)}
                        className={`px-3 py-1 rounded-full font-semibold text-white cursor-pointer text-xs md:text-sm ${
                          appointment.status === 'Pending'
                            ? 'bg-yellow-500'
                            : appointment.status === 'Confirmed'
                            ? 'bg-blue-500'
                            : appointment.status === 'Completed'
                            ? 'bg-green-500'
                            : 'bg-red-500'
                        }`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="py-4 px-4 text-sm max-w-xs truncate dark:text-gray-100">
                      {appointment.message}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="flex flex-col gap-2 justify-center items-center">
                        <div className="flex gap-2 flex-wrap justify-center">
                          <motion.a
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            href={`tel:${appointment.phone}`}
                            className="bg-green-600 text-white px-2 md:px-3 py-1 rounded-lg hover:bg-green-700 transition-colors font-semibold text-xs"
                            title="Call"
                          >
                            📞
                          </motion.a>
                          <motion.a
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            href={`https://wa.me/${appointment.phone.replace(/\D/g, '')}?text=Hello%20${appointment.name}%2C%20regarding%20your%20appointment...`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-green-500 text-white px-2 md:px-3 py-1 rounded-lg hover:bg-green-600 transition-colors font-semibold text-xs"
                            title="WhatsApp"
                          >
                            💬
                          </motion.a>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => openNotesModal(appointment)}
                            className="bg-blue-600 text-white px-2 md:px-3 py-1 rounded-lg hover:bg-blue-700 transition-colors font-semibold text-xs"
                            title="Notes"
                          >
                            📝
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => deleteAppointment(appointment._id)}
                            className="bg-red-600 text-white px-2 md:px-3 py-1 rounded-lg hover:bg-red-700 transition-colors font-semibold text-xs"
                            title="Delete"
                          >
                            🗑️
                          </motion.button>
                        </div>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}

        {/* Pagination */}
        {!loading && appointments.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-center items-center gap-2 mt-8 flex-wrap"
          >
            <button
              onClick={() => fetchAppointments(currentPage - 1)}
              disabled={currentPage === 1}
              className="border-2 border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400 px-4 py-2 rounded-lg font-semibold hover:bg-blue-600 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm"
            >
              ⬅️ Previous
            </button>
            <span className="text-sm font-semibold dark:text-gray-300">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => fetchAppointments(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="border-2 border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400 px-4 py-2 rounded-lg font-semibold hover:bg-blue-600 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm"
            >
              Next ➡️
            </button>
          </motion.div>
        )}
        </div>
      </div>
      </div>

        {showBookingModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl overflow-auto max-h-[90vh]"
            >
              <div className="flex items-center justify-between mb-6 gap-3">
                <div>
                  <h3 className="text-2xl font-semibold text-slate-900">Book Appointment</h3>
                  <p className="text-sm text-slate-500">Create a manual appointment for patients.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowBookingModal(false);
                    handleResetBookingForm();
                  }}
                  className="rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 transition"
                >
                  Close
                </button>
              </div>

              {bookingMessage && (
                <div className={`rounded-2xl p-4 mb-4 ${bookingMessageType === 'error' ? 'bg-rose-100 text-rose-700 border border-rose-200' : 'bg-emerald-100 text-emerald-700 border border-emerald-200'}`}>
                  {bookingMessage}
                </div>
              )}

              <form onSubmit={handleBookingSubmit} className="grid gap-4 md:grid-cols-2">
                <input
                  type="text"
                  placeholder="Patient Name"
                  value={bookingFormData.name}
                  onChange={(e) => setBookingFormData({ ...bookingFormData, name: e.target.value })}
                  className="w-full rounded-2xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:ring-blue-100 focus:ring-2 outline-none"
                  required
                />
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={bookingFormData.phone}
                  onChange={(e) => setBookingFormData({ ...bookingFormData, phone: e.target.value })}
                  className="w-full rounded-2xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:ring-blue-100 focus:ring-2 outline-none"
                  required
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={bookingFormData.email}
                  onChange={(e) => setBookingFormData({ ...bookingFormData, email: e.target.value })}
                  className="w-full rounded-2xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:ring-blue-100 focus:ring-2 outline-none"
                  required
                />
                <select
                  value={bookingFormData.doctor}
                  onChange={(e) => setBookingFormData({ ...bookingFormData, doctor: e.target.value, time: '' })}
                  className="w-full rounded-2xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:ring-blue-100 focus:ring-2 outline-none"
                  required
                >
                  <option value="sameer">sameer</option>
                  <option value="fahmitha">fahmitha</option>
                </select>
                <select
                  value={bookingFormData.branch}
                  onChange={(e) => setBookingFormData({ ...bookingFormData, branch: e.target.value, time: '' })}
                  className="w-full rounded-2xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:ring-blue-100 focus:ring-2 outline-none"
                  required
                >
                  <option value="Adirampattinam">Adirampattinam</option>
                  <option value="Pattukkottai">Pattukkottai</option>
                </select>
                <input
                  type="date"
                  value={bookingFormData.date}
                  onChange={(e) => setBookingFormData({ ...bookingFormData, date: e.target.value, time: '' })}
                  className="w-full rounded-2xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:ring-blue-100 focus:ring-2 outline-none"
                  required
                />
                <div className="w-full">
                  <select
                    value={bookingFormData.time}
                    onChange={(e) => setBookingFormData({ ...bookingFormData, time: e.target.value })}
                    className="w-full rounded-2xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:ring-blue-100 focus:ring-2 outline-none"
                    required
                  >
                    <option value="" disabled>
                      {bookingSlotsLoading ? 'Loading slots...' : 'Select available slot'}
                    </option>
                    {!bookingSlotsLoading && bookingAvailableSlots.length === 0 && (
                      <option value="" disabled>
                        {bookingSlotsError || 'No available slots for selected doctor, branch, and date'}
                      </option>
                    )}
                    {bookingAvailableSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  {bookingSlotsError && <p className="text-sm text-red-600 mt-2">{bookingSlotsError}</p>}
                </div>
                <textarea
                  placeholder="Notes (optional)"
                  value={bookingFormData.notes}
                  onChange={(e) => setBookingFormData({ ...bookingFormData, notes: e.target.value })}
                  className="w-full md:col-span-2 rounded-2xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:ring-blue-100 focus:ring-2 outline-none"
                />
                <button
                  type="submit"
                  className="md:col-span-2 rounded-2xl bg-blue-600 text-white px-6 py-3 font-semibold hover:bg-blue-700 transition"
                >
                  Book Appointment
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}

      {/* Notes Modal */}
      {showNotesModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="bg-white dark:bg-slate-800 rounded-lg p-6 max-w-md w-full"
          >
            <h3 className="text-2xl font-bold mb-4 dark:text-white">📝 Edit Notes</h3>
            <textarea
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              placeholder="Add your notes here..."
              rows="6"
              className="w-full p-3 border-2 border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors resize-none"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={saveNotes}
                className="gradient-btn flex-1 py-2 font-semibold"
              >
                ✅ Save
              </button>
              <button
                onClick={() => setShowNotesModal(false)}
                className="border-2 border-gray-300 dark:border-slate-600 text-gray-600 dark:text-gray-300 flex-1 py-2 rounded-lg font-semibold hover:bg-gray-100 dark:hover:bg-slate-700 transition-all"
              >
                ❌ Cancel
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default Admin;
