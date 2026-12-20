'use client';

import React from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  Filter,
  LogOut,
  MapPin,
  Phone,
  RefreshCw,
  RotateCcw,
  Stethoscope,
  Trophy,
  Users,
} from 'lucide-react';
import AdminAwards from './AdminAwards';
import AdminSurgeries from './AdminSurgeries';

const statusOptions = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

const statusBadge = {
  Pending: 'bg-amber-100 text-amber-700',
  Confirmed: 'bg-blue-100 text-blue-700',
  Completed: 'bg-emerald-100 text-emerald-700',
  Cancelled: 'bg-rose-100 text-rose-700',
};

const formatInputDate = (value) => {
  if (!value) return '';
  const [year, month, day] = value.split('-');
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
};

const formatAppointmentDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB');
};

const AdminMobileDashboard = ({
  stats,
  adminMenu,
  setAdminMenu,
  onRefresh,
  onBook,
  onExport,
  onLogout,
  appointments,
  loading,
  resultCount,
  draft,
  setDraft,
  applied,
  onApply,
  onReset,
  onRemoveStatus,
  onRemoveDates,
  sortOrder,
  setSortOrder,
  openId,
  setOpenId,
  onStatus,
  onDelete,
  onNotes,
  currentPage,
  totalPages,
  onPage,
}) => {
  const actions = [
    { label: 'Refresh', aria: 'Refresh', icon: RefreshCw, iconClass: 'bg-blue-50 text-blue-600', onClick: onRefresh },
    { label: 'Book', aria: 'Book Appointment', icon: Calendar, iconClass: 'bg-violet-50 text-violet-600', onClick: onBook },
    { label: 'Export CSV', aria: 'Export CSV', icon: Download, iconClass: 'bg-emerald-50 text-emerald-600', onClick: onExport },
    { label: 'Logout', aria: 'Logout', icon: LogOut, iconClass: 'bg-rose-50 text-rose-600', onClick: onLogout },
  ];

  const statCards = [
    { label: 'Total', value: stats.totalAppointments, icon: Users, box: 'bg-blue-50 dark:bg-blue-950/40', iconBox: 'bg-white text-blue-600 dark:bg-slate-900', valueClass: 'text-blue-600' },
    { label: 'Today', value: stats.todayAppointments, icon: Calendar, box: 'bg-emerald-50 dark:bg-emerald-950/30', iconBox: 'bg-white text-emerald-600 dark:bg-slate-900', valueClass: 'text-emerald-600' },
    { label: 'Pending', value: stats.pendingAppointments, icon: Clock, box: 'bg-amber-50 dark:bg-amber-950/30', iconBox: 'bg-white text-amber-500 dark:bg-slate-900', valueClass: 'text-amber-500' },
    { label: 'Completed', value: stats.completedAppointments, icon: CheckCircle2, box: 'bg-violet-50 dark:bg-violet-950/30', iconBox: 'bg-white text-violet-600 dark:bg-slate-900', valueClass: 'text-violet-600' },
  ];

  const visibleAppointments = [...(Array.isArray(appointments) ? appointments : [])].sort((a, b) => {
    const aTime = new Date(a.date).getTime() || 0;
    const bTime = new Date(b.date).getTime() || 0;
    if (aTime === bTime) {
      const aCreated = new Date(a.createdAt || 0).getTime() || 0;
      const bCreated = new Date(b.createdAt || 0).getTime() || 0;
      return sortOrder === 'oldest' ? aCreated - bCreated : bCreated - aCreated;
    }
    return sortOrder === 'oldest' ? aTime - bTime : bTime - aTime;
  });

  const hasDateFilter = Boolean(applied.from || applied.to);
  const hasStatusFilter = applied.status !== 'All';
  const dateChip = [formatInputDate(applied.from), formatInputDate(applied.to)].filter(Boolean).join(' – ');

  return (
    <div className="min-h-[calc(100vh-6rem)] overflow-x-hidden bg-[#f4f7fb] text-slate-900 dark:bg-slate-950 dark:text-slate-100 md:hidden">
      <div className="mx-auto w-full max-w-lg space-y-4 px-4 pb-10 pt-2">
        <div className="rounded-2xl bg-gradient-to-r from-[#2f6bff] to-[#2456e0] px-4 py-4 text-white shadow-lg shadow-blue-500/20">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <BarChart3 className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="text-lg font-bold leading-tight">Admin Dashboard</p>
              <p className="mt-0.5 text-xs text-white/80">Manage appointments, awards and more</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                type="button"
                aria-label={action.aria}
                onClick={action.onClick}
                className="flex min-w-0 flex-col items-center gap-1.5 rounded-2xl border border-slate-100 bg-white px-1 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${action.iconClass}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-center text-[11px] font-semibold leading-tight text-slate-700 dark:text-slate-200">
                  {action.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setAdminMenu('appointments')}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-xs font-semibold ${
              adminMenu === 'appointments'
                ? 'bg-[#2f6bff] text-white shadow-sm'
                : 'border border-slate-200 bg-white text-[#2f6bff] dark:border-slate-700 dark:bg-slate-900'
            }`}
          >
            <Calendar className="h-4 w-4 shrink-0" />
            Appointments
          </button>
          <button
            type="button"
            onClick={() => setAdminMenu('awards')}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-xs font-semibold ${
              adminMenu === 'awards'
                ? 'bg-[#2f6bff] text-white shadow-sm'
                : 'border border-slate-200 bg-white text-[#2f6bff] dark:border-slate-700 dark:bg-slate-900'
            }`}
          >
            <Trophy className="h-4 w-4 shrink-0" />
            Awards
          </button>
          <button
            type="button"
            onClick={() => setAdminMenu('surgeries')}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-xs font-semibold ${
              adminMenu === 'surgeries'
                ? 'bg-[#2f6bff] text-white shadow-sm'
                : 'border border-slate-200 bg-white text-[#2f6bff] dark:border-slate-700 dark:bg-slate-900'
            }`}
          >
            <Stethoscope className="h-4 w-4 shrink-0" />
            Surgeries
          </button>
        </div>

        {adminMenu === 'awards' ? (
          <AdminAwards compact />
        ) : adminMenu === 'surgeries' ? (
          <AdminSurgeries compact />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              {statCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.label} className={`flex items-center gap-3 rounded-2xl p-3 ${card.box}`}>
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-sm ${card.iconBox}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
                      <p className={`text-2xl font-bold leading-none ${card.valueClass}`}>{card.value ?? 0}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2 text-sm font-bold">
                  <Calendar className="h-4 w-4 shrink-0 text-[#2f6bff]" />
                  Filter Appointments
                </div>
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#2f6bff]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
                <label className="min-w-0 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  From Date
                  <input
                    type="date"
                    value={draft.from}
                    onChange={(event) => setDraft((current) => ({ ...current, from: event.target.value }))}
                    className="mt-1 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2.5 text-xs text-slate-900 outline-none focus:border-[#2f6bff] dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:[color-scheme:dark]"
                  />
                </label>
                <label className="min-w-0 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  To Date
                  <input
                    type="date"
                    value={draft.to}
                    onChange={(event) => setDraft((current) => ({ ...current, to: event.target.value }))}
                    className="mt-1 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2.5 text-xs text-slate-900 outline-none focus:border-[#2f6bff] dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:[color-scheme:dark]"
                  />
                </label>
              </div>

              <label className="mt-3 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Status
                <span className="relative mt-1 block">
                  <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <select
                    value={draft.status}
                    onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm text-slate-900 outline-none focus:border-[#2f6bff] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="All">All Status</option>
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </span>
              </label>

              <button
                type="button"
                onClick={onApply}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2f6bff] px-4 py-3 text-sm font-semibold text-white"
              >
                <Filter className="h-4 w-4" />
                Apply Filter
              </button>
            </section>

            {(hasDateFilter || hasStatusFilter) && (
              <div className="flex flex-wrap items-center gap-2">
                {hasDateFilter && (
                  <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm dark:bg-slate-900 dark:text-slate-200">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">{dateChip}</span>
                    <button type="button" aria-label="Remove date filter" onClick={onRemoveDates} className="text-slate-400">
                      ×
                    </button>
                  </span>
                )}
                {hasStatusFilter && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm dark:bg-slate-900 dark:text-slate-200">
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    {applied.status}
                    <button type="button" aria-label="Remove status filter" onClick={onRemoveStatus} className="text-slate-400">
                      ×
                    </button>
                  </span>
                )}
                <button type="button" onClick={onReset} className="ml-auto text-sm font-semibold text-rose-500">
                  Clear All
                </button>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <p className="text-base font-bold">Appointments ({resultCount})</p>
              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                aria-label="Sort appointments"
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="latest">Latest</option>
                <option value="oldest">Oldest</option>
              </select>
            </div>

            {loading ? (
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                Loading appointments...
              </div>
            ) : visibleAppointments.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                No appointments found
              </div>
            ) : (
              <div className="space-y-3">
                {visibleAppointments.map((appointment) => {
                  const open = openId === appointment._id;
                  return (
                    <article
                      key={appointment._id}
                      className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/50">
                          <Users className="h-5 w-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{appointment.name}</p>
                            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusBadge[appointment.status] || 'bg-slate-100 text-slate-600'}`}>
                              {appointment.status}
                            </span>
                          </div>
                          <div className="mt-2 space-y-1.5 text-[13px] text-slate-600 dark:text-slate-300">
                            <p className="flex min-w-0 items-center gap-2">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                              <span className="truncate">{appointment.branch}</span>
                            </p>
                            <p className="flex items-center gap-2">
                              <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                              {formatAppointmentDate(appointment.date)}
                            </p>
                            <p className="flex min-w-0 items-center gap-2">
                              <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                              <span className="truncate">{appointment.phone}</span>
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label={`View details for ${appointment.name}`}
                          aria-expanded={open}
                          onClick={() => setOpenId(open ? null : appointment._id)}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400"
                        >
                          <ChevronRight className={`h-5 w-5 transition ${open ? 'rotate-90' : ''}`} />
                        </button>
                      </div>

                      {open && (
                        <div className="mt-3 space-y-3 border-t border-slate-100 pt-3 text-sm dark:border-slate-800">
                          <p className="break-all text-slate-600 dark:text-slate-300">
                            <span className="font-semibold text-slate-800 dark:text-slate-100">Email: </span>
                            {appointment.email}
                          </p>
                          <p className="text-slate-600 dark:text-slate-300">
                            <span className="font-semibold text-slate-800 dark:text-slate-100">Doctor: </span>
                            {appointment.doctor}
                          </p>
                          <p className="text-slate-600 dark:text-slate-300">
                            <span className="font-semibold text-slate-800 dark:text-slate-100">Time: </span>
                            {appointment.time || 'N/A'}
                          </p>
                          {appointment.message && (
                            <p className="break-words text-slate-600 dark:text-slate-300">
                              <span className="font-semibold text-slate-800 dark:text-slate-100">Message: </span>
                              {appointment.message}
                            </p>
                          )}
                          {appointment.notes && (
                            <p className="break-words text-slate-600 dark:text-slate-300">
                              <span className="font-semibold text-slate-800 dark:text-slate-100">Notes: </span>
                              {appointment.notes}
                            </p>
                          )}
                          <label className="block text-xs font-semibold text-slate-500">
                            Update status
                            <select
                              value={appointment.status}
                              onChange={(event) => onStatus(appointment._id, event.target.value)}
                              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            >
                              {statusOptions.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <a
                              href={`tel:${appointment.phone}`}
                              className="rounded-xl bg-emerald-600 px-3 py-2.5 text-center text-xs font-semibold text-white"
                            >
                              Call
                            </a>
                            <a
                              href={`https://wa.me/${String(appointment.phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(`Hello ${appointment.name}, regarding your appointment...`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-xl bg-green-500 px-3 py-2.5 text-center text-xs font-semibold text-white"
                            >
                              WhatsApp
                            </a>
                            <button
                              type="button"
                              onClick={() => onNotes(appointment)}
                              className="rounded-xl bg-[#2f6bff] px-3 py-2.5 text-xs font-semibold text-white"
                            >
                              Notes
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete(appointment._id)}
                              className="rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-semibold text-white"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            {!loading && totalPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="min-w-0 flex-1 rounded-xl border border-[#2f6bff] px-3 py-2 text-sm font-semibold text-[#2f6bff] disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="shrink-0 text-xs font-semibold">
                  {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => onPage(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  className="min-w-0 flex-1 rounded-xl border border-[#2f6bff] px-3 py-2 text-sm font-semibold text-[#2f6bff] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminMobileDashboard;
