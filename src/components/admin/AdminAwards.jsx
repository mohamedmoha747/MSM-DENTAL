'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Pencil, Trash2 } from 'lucide-react';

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

const AdminAwards = ({ compact = false }) => {
  const [awards, setAwards] = useState([]);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editFile, setEditFile] = useState(null);
  const [editPreview, setEditPreview] = useState('');

  const fetchAwards = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/awards');
      setAwards(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setMessageType('error');
      setMessage(error.response?.data?.message || 'Could not load awards.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAwards();
  }, []);

  const onFileChange = (event) => {
    const nextFile = event.target.files?.[0] || null;
    setFile(nextFile);
    setPreview(nextFile ? URL.createObjectURL(nextFile) : '');
  };

  const addAward = async (event) => {
    event.preventDefault();
    if (!title.trim() || !file) {
      setMessageType('error');
      setMessage('Enter a title and choose an image.');
      return;
    }

    setSaving(true);
    setMessage('');
    try {
      const image = await compressImage(file);
      const response = await axios.post('/api/awards', { title: title.trim(), image });
      setAwards((current) => [response.data, ...current]);
      setTitle('');
      setFile(null);
      setPreview('');
      event.target.reset();
      setMessageType('success');
      setMessage('Award added. It is now visible on the website.');
    } catch (error) {
      setMessageType('error');
      setMessage(error.response?.data?.message || error.message || 'Could not add the award.');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (award) => {
    setEditingId(award._id);
    setEditTitle(award.title);
    setEditFile(null);
    setEditPreview('');
    setMessage('');
  };

  const saveEdit = async (event) => {
    event.preventDefault();
    if (!editTitle.trim()) {
      setMessageType('error');
      setMessage('Enter an award title.');
      return;
    }

    setSaving(true);
    setMessage('');
    try {
      const payload = { title: editTitle.trim() };
      if (editFile) payload.image = await compressImage(editFile);
      const response = await axios.put(`/api/awards/${editingId}`, payload);
      setAwards((current) => current.map((award) => (award._id === editingId ? response.data : award)));
      setEditingId(null);
      setEditFile(null);
      setEditPreview('');
      setMessageType('success');
      setMessage('Award updated.');
    } catch (error) {
      setMessageType('error');
      setMessage(error.response?.data?.message || error.message || 'Could not update the award.');
    } finally {
      setSaving(false);
    }
  };

  const removeAward = async (id) => {
    if (!window.confirm('Delete this award from the website?')) return;
    try {
      await axios.delete(`/api/awards/${id}`);
      setAwards((current) => current.filter((award) => award._id !== id));
    } catch (error) {
      setMessageType('error');
      setMessage(error.response?.data?.message || 'Could not delete the award.');
    }
  };

  if (compact) {
    return (
      <div className="space-y-4">
        <form onSubmit={addAward} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="mb-3 text-base font-bold dark:text-white">Add Award</p>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-300">
            Award Title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              placeholder="Award title"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-900 outline-none focus:border-[#2f6bff] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </label>
          <label className="mt-3 block text-xs font-semibold text-slate-500 dark:text-slate-300">
            Award Image
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onFileChange}
              className="mt-1 block w-full max-w-full text-sm"
            />
          </label>
          {preview && (
            <img src={preview} alt="Selected award" className="mt-3 h-28 w-full rounded-xl bg-slate-100 object-contain" />
          )}
          {message && (
            <p className={`mt-3 text-sm font-semibold ${messageType === 'error' ? 'text-red-600' : 'text-green-600'}`}>
              {message}
            </p>
          )}
          <button
            type="submit"
            disabled={saving}
            className="mt-3 w-full rounded-xl bg-[#2f6bff] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving && !editingId ? 'Saving...' : 'Add Award'}
          </button>
        </form>

        <div className="space-y-3">
          <p className="text-base font-bold dark:text-white">Award List</p>
          {loading && <p className="text-sm text-slate-500">Loading awards...</p>}
          {!loading && awards.length === 0 && (
            <p className="rounded-2xl border border-slate-200 bg-white px-4 py-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              No awards added yet. The website still shows the existing award photos.
            </p>
          )}
          {awards.map((award) => (
            <div key={award._id} className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              {editingId === award._id ? (
                <form onSubmit={saveEdit} className="space-y-3">
                  <input
                    value={editTitle}
                    onChange={(event) => setEditTitle(event.target.value)}
                    maxLength={120}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-[#2f6bff] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => {
                      const nextFile = event.target.files?.[0] || null;
                      setEditFile(nextFile);
                      setEditPreview(nextFile ? URL.createObjectURL(nextFile) : '');
                    }}
                    className="block w-full max-w-full text-sm"
                  />
                  <img
                    src={editPreview || award.image}
                    alt={editTitle || award.title}
                    className="h-28 w-full rounded-xl bg-slate-100 object-contain"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button type="submit" disabled={saving} className="rounded-xl bg-[#2f6bff] px-3 py-2 text-xs font-semibold text-white disabled:opacity-60">
                      {saving ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-slate-700"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex items-center gap-3">
                  <img src={award.image} alt={award.title} className="h-16 w-16 shrink-0 rounded-xl bg-slate-100 object-contain" />
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-semibold dark:text-white">{award.title}</p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(award)}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => removeAward(award._id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <form onSubmit={addAward} className="card-hover p-6">
        <h3 className="text-xl font-bold mb-4 dark:text-white">Add award</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block text-sm font-semibold dark:text-gray-200">
            Award title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              placeholder="39th IDA Tamil Nadu State Conference 2026"
              className="mt-2 w-full p-3 border-2 border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:border-blue-500"
            />
          </label>
          <label className="block text-sm font-semibold dark:text-gray-200">
            Award image
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onFileChange}
              className="mt-2 w-full text-sm"
            />
          </label>
        </div>
        {preview && (
          <img src={preview} alt="Selected award" className="mt-4 h-40 w-auto rounded-lg object-contain bg-gray-100" />
        )}
        {message && (
          <p className={`mt-4 text-sm font-semibold ${messageType === 'error' ? 'text-red-600' : 'text-green-600'}`}>
            {message}
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Add award'}
        </button>
      </form>

      <div className="card-hover p-6">
        <h3 className="text-xl font-bold mb-4 dark:text-white">Award list</h3>
        {loading && <p className="text-sm text-gray-500">Loading awards...</p>}
        {!loading && awards.length === 0 && (
          <p className="text-sm text-gray-500">No awards added yet. The website still shows the existing award photos.</p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {awards.map((award) => (
            <div key={award._id} className="border border-gray-200 dark:border-slate-600 rounded-xl overflow-hidden">
              <img src={award.image} alt={award.title} className="h-48 w-full object-contain bg-gray-100" />
              <div className="p-3 flex items-center justify-between gap-3">
                <p className="font-semibold text-sm dark:text-white">{award.title}</p>
                <button
                  type="button"
                  onClick={() => removeAward(award._id)}
                  className="bg-red-600 text-white px-3 py-1 rounded-lg text-xs font-semibold"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminAwards;
