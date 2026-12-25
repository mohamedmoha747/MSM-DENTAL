'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { ImagePlus, Pencil, Plus, Trash2 } from 'lucide-react';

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
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

const SECTIONS = [
  {
    id: 'hero',
    label: 'Hero',
    single: true,
    image: true,
    fields: [
      { key: 'title', label: 'Main heading' },
      { key: 'subtitle', label: 'Sub heading' },
      { key: 'description', label: 'Intro text', area: true },
    ],
  },
  {
    id: 'about',
    label: 'About',
    single: true,
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'description', label: 'About text', area: true, rows: 7 },
    ],
  },
  {
    id: 'treatment',
    label: 'Treatments',
    image: true,
    fields: [
      { key: 'category', label: 'Category', placeholder: 'Dental Services' },
      { key: 'title', label: 'Treatment name' },
      { key: 'description', label: 'Short description', area: true },
    ],
  },
  {
    id: 'doctor',
    label: 'Doctors',
    image: true,
    fields: [
      { key: 'title', label: 'Doctor name' },
      { key: 'subtitle', label: 'Qualifications' },
      { key: 'description', label: 'Specialization', area: true, rows: 2 },
      { key: 'meta', label: 'Reg. No' },
    ],
  },
  {
    id: 'equipment',
    label: 'Equipment',
    fields: [
      { key: 'title', label: 'Equipment name' },
      { key: 'meta', label: 'Icon / emoji', placeholder: '📸' },
    ],
  },
  {
    id: 'contact',
    label: 'Contact',
    fields: [
      { key: 'title', label: 'Branch name' },
      { key: 'description', label: 'Address', area: true, rows: 2 },
      { key: 'subtitle', label: 'Phone' },
      { key: 'extra', label: 'Email' },
      { key: 'meta', label: 'Working hours', area: true, rows: 3 },
    ],
  },
  {
    id: 'digital',
    label: 'Digital',
    image: true,
    fields: [
      { key: 'category', label: 'Collection', placeholder: 'Laser' },
      { key: 'title', label: 'Photo title' },
    ],
  },
  {
    id: 'participants',
    label: 'Participants',
    image: true,
    fields: [{ key: 'title', label: 'Photo title' }],
  },
  {
    id: 'social',
    label: 'Social',
    image: true,
    fields: [
      { key: 'category', label: 'Collection', placeholder: 'Free Dental Camps' },
      { key: 'title', label: 'Photo title' },
    ],
  },
];

const emptyForm = { title: '', subtitle: '', description: '', image: '', category: '', meta: '', extra: '' };

const inputClass =
  'mt-1 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-base text-slate-900 outline-none focus:border-[#2f6bff] dark:border-slate-700 dark:bg-slate-800 dark:text-white';

const areaClass =
  'mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-base text-slate-900 outline-none focus:border-[#2f6bff] dark:border-slate-700 dark:bg-slate-800 dark:text-white';

const AdminSiteContent = () => {
  const [sectionId, setSectionId] = useState('hero');
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const requestRef = useRef(0);

  const section = useMemo(() => SECTIONS.find((item) => item.id === sectionId) || SECTIONS[0], [sectionId]);

  const load = async (nextSection = sectionId) => {
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    setLoading(true);
    setMessage('');
    setItems([]);
    setEditingId(null);
    setForm(emptyForm);
    try {
      const response = await axios.get(`/api/site-content?section=${nextSection}`);
      if (requestId !== requestRef.current) return;
      const list = Array.isArray(response.data) ? response.data : [];
      setItems(list);
      const current = SECTIONS.find((item) => item.id === nextSection);
      if (current?.single && list[0]) {
        setEditingId(list[0]._id);
        setForm({ ...emptyForm, ...list[0] });
      }
    } catch (error) {
      if (requestId !== requestRef.current) return;
      setMessageType('error');
      setMessage(error.response?.data?.message || 'Could not load this section.');
    } finally {
      if (requestId === requestRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    load(sectionId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionId]);

  const onImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const image = await compressImage(file);
      setForm((current) => ({ ...current, image }));
    } catch (error) {
      setMessageType('error');
      setMessage(error.message);
    }
  };

  const save = async (event) => {
    event.preventDefault();
    if (loading) return;
    setSaving(true);
    setMessage('');
    try {
      const payload = { ...form, section: sectionId };
      if (editingId) {
        await axios.put(`/api/site-content/${editingId}`, payload);
      } else {
        await axios.post('/api/site-content', payload);
      }
      await load(sectionId);
      setMessageType('success');
      setMessage('Saved. The website will show this update.');
    } catch (error) {
      setMessageType('error');
      setMessage(error.response?.data?.message || 'Could not save.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this item from the website?')) return;
    try {
      await axios.delete(`/api/site-content/${id}`);
      await load(sectionId);
    } catch (error) {
      setMessageType('error');
      setMessage(error.response?.data?.message || 'Could not delete.');
    }
  };

  const startEdit = (item) => {
    setEditingId(item._id);
    setForm({ ...emptyForm, ...item });
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-sm font-bold text-slate-800 dark:text-white">Website sections</p>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {SECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSectionId(item.id)}
              className={`h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${
                sectionId === item.id
                  ? 'bg-[#2f6bff] text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-[#0f2557] dark:border-slate-700 dark:bg-slate-900 dark:text-blue-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={save} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-base font-bold text-[#0f2557] dark:text-white">
              {section.single ? `Edit ${section.label}` : editingId ? `Edit ${section.label}` : `Add ${section.label}`}
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {section.single ? 'Update this section, then save.' : 'Fill the form, then tap save. Existing items are listed below.'}
            </p>
          </div>
        </div>

        {section.fields.map((field) => (
          <label key={field.key} className="block text-xs font-semibold text-slate-500 dark:text-slate-300">
            {field.label}
            {field.area ? (
              <textarea
                value={form[field.key] || ''}
                onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))}
                rows={field.rows || 4}
                placeholder={field.placeholder || ''}
                className={areaClass}
              />
            ) : (
              <input
                value={form[field.key] || ''}
                onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))}
                placeholder={field.placeholder || ''}
                className={inputClass}
              />
            )}
          </label>
        ))}

        {section.image ? (
          <label className="block">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-300">Photo</span>
            <span className="mt-1 flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-3 text-sm font-semibold text-[#2f6bff] dark:border-slate-600 dark:bg-slate-800">
              <ImagePlus className="h-5 w-5" />
              {form.image ? 'Change photo' : 'Choose photo'}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onImage} className="sr-only" />
            </span>
            {form.image ? <img src={form.image} alt="" className="mt-2 h-36 w-full rounded-xl bg-slate-100 object-cover" /> : null}
          </label>
        ) : null}

        <button
          type="submit"
          disabled={saving || loading}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2f6bff] text-sm font-bold text-white disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          {loading ? 'Loading…' : saving ? 'Saving…' : editingId ? 'Save changes' : 'Add item'}
        </button>
        {!section.single && editingId ? (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm(emptyForm);
            }}
            className="h-12 w-full rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
          >
            Cancel edit
          </button>
        ) : null}
        {message ? (
          <p className={`text-sm font-semibold ${messageType === 'error' ? 'text-rose-600' : 'text-emerald-600'}`}>{message}</p>
        ) : null}
      </form>

      {!section.single ? (
        <div className="space-y-3">
          <p className="text-base font-bold dark:text-white">{section.label} list</p>
          {loading ? <p className="text-sm text-slate-500">Loading…</p> : null}
          {!loading && items.length === 0 ? (
            <p className="rounded-2xl border border-slate-200 bg-white px-4 py-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              No items yet. Add the first one above.
            </p>
          ) : null}
          {items.map((item) => (
            <article key={item._id} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex gap-3">
                {item.image ? <img src={item.image} alt="" className="h-16 w-16 shrink-0 rounded-xl bg-slate-100 object-cover" /> : null}
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-bold text-[#0f2557] dark:text-white">{item.title || item.category || 'Photo'}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{item.description || item.subtitle || item.meta || item.category}</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="flex h-11 items-center justify-center gap-1 rounded-xl bg-blue-50 text-sm font-semibold text-blue-700"
                >
                  <Pencil className="h-4 w-4" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => remove(item._id)}
                  className="flex h-11 items-center justify-center gap-1 rounded-xl bg-rose-50 text-sm font-semibold text-rose-700"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default AdminSiteContent;
