'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Pencil, Plus, Trash2, X } from 'lucide-react';

const compressImage = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not read the image.'));
      img.onload = () => {
        const maxSide = 1400;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const context = canvas.getContext('2d');
        context.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

const emptyForm = () => ({
  title: '',
  category: 'Surgical Care',
  shortDescription: '',
  overview: '',
  treatmentImage: '',
  caseTitle: '',
  caseDescription: '',
  beforeImage: '',
  afterImage: '',
});

const AdminSurgeries = ({ compact = false }) => {
  const [surgeries, setSurgeries] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  const fetchSurgeries = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/surgeries');
      setSurgeries(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setMessageType('error');
      setMessage(error.response?.data?.message || 'Could not load surgeries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSurgeries();
  }, []);

  const handleImagePick = async (field, event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      setForm((prev) => ({ ...prev, [field]: compressed }));
    } catch (error) {
      setMessageType('error');
      setMessage(error.message || 'Could not process image.');
    }
  };

  const resetForm = () => {
    setForm(emptyForm());
    setEditingId(null);
  };

  const startEdit = (surgery) => {
    const firstCase = surgery.beforeAfterCases?.[0] || {};
    setEditingId(surgery._id);
    setForm({
      title: surgery.title || '',
      category: surgery.category || 'Surgical Care',
      shortDescription: surgery.shortDescription || '',
      overview: surgery.overview || '',
      treatmentImage: surgery.treatmentImage || '',
      caseTitle: firstCase.title || '',
      caseDescription: firstCase.description || '',
      beforeImage: firstCase.beforeImage || '',
      afterImage: firstCase.afterImage || '',
    });
    setMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.shortDescription.trim()) {
      setMessageType('error');
      setMessage('Enter a surgery title and short description.');
      return;
    }

    setSaving(true);
    setMessage('');

    const beforeAfterCases =
      form.caseTitle.trim() || form.caseDescription.trim() || form.beforeImage || form.afterImage
        ? [
            {
              caseLabel: 'Case 01',
              title: form.caseTitle.trim() || `${form.title.trim()} — Case 01`,
              description: form.caseDescription.trim(),
              beforeImage: form.beforeImage || '',
              afterImage: form.afterImage || '',
            },
          ]
        : [];

    const payload = {
      title: form.title.trim(),
      category: form.category.trim() || 'Surgical Care',
      shortDescription: form.shortDescription.trim(),
      overview: form.overview.trim() || form.shortDescription.trim(),
      treatmentImage: form.treatmentImage || '',
      beforeAfterCases,
    };

    try {
      if (editingId) {
        const response = await axios.put(`/api/surgeries/${editingId}`, payload);
        setSurgeries((current) =>
          current.map((item) => (item._id === editingId ? response.data : item))
        );
        setMessageType('success');
        setMessage('Surgery updated on the website.');
      } else {
        const response = await axios.post('/api/surgeries', payload);
        setSurgeries((current) => [response.data, ...current]);
        setMessageType('success');
        setMessage('New surgery added. It is now visible under Our Surgical Treatments.');
      }
      resetForm();
      event.target.reset();
    } catch (error) {
      setMessageType('error');
      setMessage(error.response?.data?.message || error.message || 'Could not save surgery.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this surgery from the website?')) return;
    try {
      await axios.delete(`/api/surgeries/${id}`);
      setSurgeries((current) => current.filter((item) => item._id !== id));
      if (editingId === id) resetForm();
    } catch (error) {
      setMessageType('error');
      setMessage(error.response?.data?.message || 'Could not delete surgery.');
    }
  };

  const inputClass = compact
    ? 'mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#2f6bff] dark:border-slate-700 dark:bg-slate-800 dark:text-white'
    : 'mt-1.5 w-full rounded-lg border-2 border-gray-300 p-2.5 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-white';

  return (
    <div className="space-y-6">
      {/* Create / Edit Surgery Form */}
      <form
        onSubmit={handleSubmit}
        className={
          compact
            ? 'rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900'
            : 'card-hover p-6'
        }
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className={compact ? 'text-base font-bold dark:text-white' : 'text-xl font-bold dark:text-white'}>
            {editingId ? 'Edit Surgery' : 'Add New Surgery'}
          </h3>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              <X className="h-3.5 w-3.5" />
              Cancel Edit
            </button>
          ) : null}
        </div>

        <div className={compact ? 'space-y-3' : 'grid grid-cols-1 gap-4 md:grid-cols-2'}>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Surgery Title *
            <input
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              maxLength={120}
              placeholder="e.g., Zygomatic Implants"
              className={inputClass}
              required
            />
          </label>

          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Category
            <input
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
              maxLength={100}
              placeholder="e.g., Surgical Implantology"
              className={inputClass}
            />
          </label>

          <label className={`block text-xs font-semibold text-slate-600 dark:text-slate-300 ${compact ? '' : 'md:col-span-2'}`}>
            Short Description *
            <textarea
              value={form.shortDescription}
              onChange={(event) => setForm({ ...form, shortDescription: event.target.value })}
              maxLength={400}
              rows={2}
              placeholder="Brief summary shown on the surgery card..."
              className={inputClass}
              required
            />
          </label>

          <label className={`block text-xs font-semibold text-slate-600 dark:text-slate-300 ${compact ? '' : 'md:col-span-2'}`}>
            Detailed Overview (optional)
            <textarea
              value={form.overview}
              onChange={(event) => setForm({ ...form, overview: event.target.value })}
              maxLength={2000}
              rows={3}
              placeholder="Full clinical overview shown on the View Details page..."
              className={inputClass}
            />
          </label>

          {/* Main Image Upload */}
          <div className={compact ? '' : 'md:col-span-2'}>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Main Surgery Image
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => handleImagePick('treatmentImage', event)}
                className="mt-1.5 block w-full text-sm"
              />
            </label>
            {form.treatmentImage ? (
              <div className="mt-2 flex items-center gap-3">
                <img
                  src={form.treatmentImage}
                  alt="Main surgery preview"
                  className="h-24 w-32 rounded-xl bg-slate-100 object-contain"
                />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, treatmentImage: '' })}
                  className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700"
                >
                  Remove
                </button>
              </div>
            ) : null}
          </div>

          {/* Optional Before & After Case Upload */}
          <div className={`rounded-2xl border border-slate-200 p-3 dark:border-slate-700 ${compact ? '' : 'md:col-span-2 md:p-4'}`}>
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-300">
              Before &amp; After Case (Optional)
            </p>
            <div className={compact ? 'space-y-3' : 'grid grid-cols-1 gap-3 md:grid-cols-2'}>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Case Title
                <input
                  value={form.caseTitle}
                  onChange={(event) => setForm({ ...form, caseTitle: event.target.value })}
                  maxLength={140}
                  placeholder="e.g., Case 01 — Full Arch Restoration"
                  className={inputClass}
                />
              </label>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Case Description
                <input
                  value={form.caseDescription}
                  onChange={(event) => setForm({ ...form, caseDescription: event.target.value })}
                  maxLength={600}
                  placeholder="Brief clinical note for this case"
                  className={inputClass}
                />
              </label>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Before Image
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => handleImagePick('beforeImage', event)}
                    className="mt-1.5 block w-full text-sm"
                  />
                </label>
                {form.beforeImage ? (
                  <img
                    src={form.beforeImage}
                    alt="Before preview"
                    className="mt-2 h-24 w-full rounded-xl bg-slate-100 object-contain"
                  />
                ) : null}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  After Image
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => handleImagePick('afterImage', event)}
                    className="mt-1.5 block w-full text-sm"
                  />
                </label>
                {form.afterImage ? (
                  <img
                    src={form.afterImage}
                    alt="After preview"
                    className="mt-2 h-24 w-full rounded-xl bg-slate-100 object-contain"
                  />
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {message ? (
          <p className={`mt-4 text-sm font-semibold ${messageType === 'error' ? 'text-red-600' : 'text-green-600'}`}>
            {message}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={saving}
          className={`mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#2f6bff] px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 ${
            compact ? 'w-full' : ''
          }`}
        >
          <Plus className="h-4 w-4" />
          {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Surgery'}
        </button>
      </form>

      {/* Surgery List */}
      <div className={compact ? 'space-y-3' : 'card-hover p-6'}>
        <h3 className={compact ? 'text-base font-bold dark:text-white' : 'mb-4 text-xl font-bold dark:text-white'}>
          Added Surgeries ({surgeries.length})
        </h3>
        {loading ? <p className="text-sm text-slate-500">Loading surgeries...</p> : null}
        {!loading && surgeries.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white px-4 py-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
            No custom surgeries added yet. Default Dental Implants and Mucoepidermoid Carcinoma remain visible on the website.
          </p>
        ) : null}

        <div className={compact ? 'space-y-3' : 'grid grid-cols-1 gap-4 md:grid-cols-2'}>
          {surgeries.map((surgery) => (
            <div
              key={surgery._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <div className="flex gap-3">
                {surgery.treatmentImage ? (
                  <img
                    src={surgery.treatmentImage}
                    alt={surgery.title}
                    className="h-20 w-24 shrink-0 rounded-xl bg-slate-100 object-contain"
                  />
                ) : (
                  <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs font-semibold text-slate-400 dark:bg-slate-700">
                    No Image
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-300">
                    {surgery.category}
                  </p>
                  <p className="mt-0.5 break-words text-sm font-bold text-slate-900 dark:text-white">
                    {surgery.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                    {surgery.shortDescription}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-700">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {surgery.beforeAfterCases?.length || 0} Before/After case(s)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(surgery)}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(surgery._id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminSurgeries;
