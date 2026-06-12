/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Edit, Trash2, Plus, RefreshCw } from 'lucide-react';
import * as medicineService from '../../services/medicineService';
import type { AdminMedicineItem } from '../../services/medicineService';

const FORM_TYPES = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Inhaler', 'Suspension', 'Powder', 'Cream'];

type Props = {
  onToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
};

export const AdminMedicinePanel: React.FC<Props> = ({ onToast }) => {
  const [items, setItems] = useState<AdminMedicineItem[]>([]);
  const [stats, setStats] = useState({ generics: 0, brands: 0, interactions: 0, drug_classes: 0 });
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<'list' | 'add'>('list');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    brand: '',
    generic: '',
    strength: '',
    form: 'Tablet',
    company: '',
  });
  const [formError, setFormError] = useState('');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await medicineService.adminListMedicines(search || undefined);
      setItems(data.items);
      setStats(data.stats);
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Failed to load medicines', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, onToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleEdit = (med: AdminMedicineItem) => {
    setEditingId(med.id);
    setFormData({
      brand: med.brand_name,
      generic: med.medicine?.generic_name ?? '',
      strength: med.strength,
      form: med.dosage_form,
      company: med.manufacturer,
    });
    setTab('add');
  };

  const handleSubmit = async () => {
    const { brand, generic, strength, form, company } = formData;
    if (!brand || !generic || !strength || !company) {
      setFormError('All fields are required.');
      return;
    }
    setFormError('');
    try {
      if (editingId) {
        await medicineService.adminUpdateMedicine(editingId, { brand, generic, strength, form, company });
        onToast(`"${brand}" updated`, 'success');
      } else {
        await medicineService.adminCreateMedicine({ brand, generic, strength, form, company });
        onToast(`"${brand}" added`, 'success');
      }
      setEditingId(null);
      setFormData({ brand: '', generic: '', strength: '', form: 'Tablet', company: '' });
      setTab('list');
      load();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Save failed');
    }
  };

  const handleDelete = async (id: number, brandName: string) => {
    if (!window.confirm(`Remove "${brandName}"?`)) return;
    try {
      await medicineService.adminDeleteMedicine(id);
      onToast(`Removed "${brandName}"`, 'info');
      load();
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#003d9b]">Admin — Medicine catalog</h2>
          <p className="text-sm text-gray-500">
            {stats.generics} generics · {stats.brands} brands · {stats.drug_classes} classes · {stats.interactions} interactions
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={load} className="p-2 border rounded-lg hover:bg-gray-50" aria-label="Refresh">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => { setTab('add'); setEditingId(null); }}
            className="flex items-center gap-1 bg-[#003d9b] text-white px-4 py-2 rounded-lg text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> Add medicine
          </button>
        </div>
      </div>

      {tab === 'list' && (
        <>
          <input
            className="w-full max-w-md border rounded-xl px-4 py-2 text-sm"
            placeholder="Search brand, generic, company…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
          />
          <div className="grid gap-3">
            {items.map((med) => (
              <div key={med.id} className="bg-white border rounded-xl p-4 flex flex-wrap justify-between gap-3">
                <div>
                  <p className="font-semibold text-gray-900">
                    {med.brand_name} <span className="text-gray-400 font-normal">{med.strength}</span>
                  </p>
                  <p className="text-sm text-gray-600">
                    {med.medicine?.generic_name} · {med.dosage_form} · {med.manufacturer}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => handleEdit(med)} className="flex items-center gap-1 text-sm border rounded-lg px-3 py-1.5 text-gray-600 hover:bg-gray-50">
                    <Edit className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(med.id, med.brand_name)} className="flex items-center gap-1 text-sm border rounded-lg px-3 py-1.5 text-red-600 hover:bg-red-50">
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'add' && (
        <div className="bg-white border rounded-xl p-6 max-w-lg">
          <p className="font-semibold mb-4">{editingId ? 'Edit medicine' : 'Add new medicine'}</p>
          {(['brand', 'generic', 'strength', 'company'] as const).map((field) => (
            <div key={field} className="mb-3">
              <label className="text-xs font-semibold text-gray-600 capitalize block mb-1">{field} *</label>
              <input
                className="w-full border rounded-lg px-3 py-2 text-sm"
                value={formData[field]}
                onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
              />
            </div>
          ))}
          <div className="mb-4">
            <label className="text-xs font-semibold text-gray-600 block mb-1">Form *</label>
            <select
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={formData.form}
              onChange={(e) => setFormData({ ...formData, form: e.target.value })}
            >
              {FORM_TYPES.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </div>
          {formError && <p className="text-sm text-red-600 mb-3">{formError}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={handleSubmit} className="flex-1 bg-[#003d9b] text-white py-2.5 rounded-lg font-semibold text-sm">
              {editingId ? 'Update medicine' : 'Submit new medicine'}
            </button>
            {editingId && (
              <button type="button" onClick={() => { setEditingId(null); setTab('list'); setFormError(''); }} className="border px-4 py-2.5 rounded-lg text-sm text-gray-600">
                Cancel
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
