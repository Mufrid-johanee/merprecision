/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { Search, Plus, Trash2, AlertTriangle, Check, ShoppingCart } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import * as medicineService from '../../services/medicineService';
import * as drugInteractionService from '../../services/drugInteractionService';
import * as cartService from '../../services/cartService';
import type { DrugInteractionHit } from '../../services/drugInteractionService';
import type { DimsBrand, PrescriptionLineItem } from '../../types/dims';

type Props = {
  onSubmit: (items: PrescriptionLineItem[], safe: boolean, overrides?: Record<string, string>) => void;
};

const severityClass: Record<string, string> = {
  HIGH: 'bg-red-100 border-red-300 text-red-900',
  MEDIUM: 'bg-amber-100 border-amber-300 text-amber-900',
  LOW: 'bg-blue-100 border-blue-300 text-blue-900',
};

export const PrescriptionPad: React.FC<Props> = ({ onSubmit }) => {
  const { addToast, refreshCart, setCartOpen } = useApp();
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<DimsBrand[]>([]);
  const [lines, setLines] = useState<PrescriptionLineItem[]>([]);
  const [alerts, setAlerts] = useState<DrugInteractionHit[]>([]);
  const [overrideReason, setOverrideReason] = useState('');
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [blockRx, setBlockRx] = useState(false);

  const search = useCallback(async () => {
    if (query.length < 2) return;
    setHits(await medicineService.searchMedicines(query));
  }, [query]);

  const addLine = async (brand: DimsBrand) => {
    if (lines.some((l) => l.medicine_brand_id === brand.id)) return;
    const generic = brand.medicine?.generic_name ?? brand.brand_name;
    const existing = lines.map((l) => l.generic_name).filter(Boolean);
    const hits = await drugInteractionService.checkDrugInteraction(generic, existing);
    if (hits.length > 0) {
      setAlerts(hits);
      addToast('Drug interaction detected. Review alert before continuing.', 'error');
    } else {
      setAlerts([]);
    }
    setLines((prev) => [
      ...prev,
      {
        medicine_brand_id: brand.id,
        brand_name: brand.brand_name,
        generic_name: generic,
        strength: brand.strength,
        dosage: '1 tab',
        duration: '5 days',
        instructions: 'After meals',
      },
    ]);
    setQuery('');
    setHits([]);
  };

  const applyOverride = () => {
    if (!overrideReason.trim()) {
      addToast('Enter a reason to override the interaction alert.', 'info');
      return;
    }
    const key = alerts.map((a) => `${a.drug_a}|${a.drug_b}`).join(';');
    setOverrides((prev) => ({ ...prev, [key]: overrideReason.trim() }));
    setAlerts([]);
    setOverrideReason('');
    addToast('Override recorded for this prescription.', 'success');
  };

  const addLineToOrder = async (brandId: number, brandName: string) => {
    try {
      await cartService.addToCart(brandId, 1);
      await refreshCart();
      addToast(`${brandName} added to order cart.`, 'success');
      setCartOpen(true);
    } catch (e) {
      addToast(e instanceof Error ? e.message : 'Could not add to cart', 'error');
    }
  };

  const validateAndSubmit = async () => {
    if (lines.length === 0) {
      addToast('Add at least one medicine.', 'info');
      return;
    }
    if (alerts.length > 0 && !overrideReason.trim()) {
      addToast('Resolve or override interaction alerts first.', 'error');
      return;
    }
    const v = await medicineService.validatePrescription(lines);
    setBlockRx(!v.can_prescribe);
    setValidationMsg(
      v.safe
        ? 'No major interactions — safe to prescribe.'
        : `${v.summary.major_count} major interaction(s) — review before prescribing.`
    );
    if (v.can_prescribe || Object.keys(overrides).length > 0) {
      onSubmit(lines, true, overrides);
      addToast('Prescription added to consultation.', 'success');
      setLines([]);
      setAlerts([]);
      setOverrides({});
    } else {
      addToast('Blocked: major drug interaction detected.', 'error');
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
      <div className="p-3 border-b bg-white">
        <p className="text-xs font-bold text-[#003d9b] flex items-center gap-1">
          <Search className="w-3.5 h-3.5" /> DIMS Prescription Pad
        </p>
        <div className="flex gap-1 mt-2">
          <input
            className="flex-1 text-xs border rounded-lg px-2 py-1.5"
            placeholder="Search medicine..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && search()}
          />
          <button type="button" onClick={search} className="px-2 py-1 bg-[#003d9b] text-white rounded-lg text-xs">
            Go
          </button>
        </div>
        {hits.length > 0 && (
          <ul className="mt-2 max-h-24 overflow-y-auto border rounded-lg bg-white">
            {hits.map((h) => (
              <li key={h.id}>
                <button
                  type="button"
                  className="w-full text-left text-[10px] px-2 py-1.5 hover:bg-blue-50 flex justify-between"
                  onClick={() => addLine(h)}
                >
                  <span>{h.brand_name} ({h.medicine?.generic_name})</span>
                  <Plus className="w-3 h-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {alerts.length > 0 && (
        <div className="p-2 space-y-2 border-b bg-red-50/50 max-h-40 overflow-y-auto">
          {alerts.map((a, i) => (
            <div key={i} className={`text-[10px] p-2 rounded-lg border ${severityClass[a.severity]}`}>
              <span className="font-bold">{a.severity}</span> — {a.drug_a} + {a.drug_b}
              <p className="mt-1">{a.effect_description}</p>
            </div>
          ))}
          <input
            className="w-full text-[10px] border rounded px-2 py-1"
            placeholder="Override reason (required to continue)"
            value={overrideReason}
            onChange={(e) => setOverrideReason(e.target.value)}
          />
          <button type="button" onClick={applyOverride} className="w-full py-1 bg-amber-600 text-white rounded text-[10px] font-bold">
            Override alert
          </button>
        </div>
      )}

      <ul className="flex-1 overflow-y-auto p-2 space-y-2">
        {lines.map((line, idx) => (
          <li key={line.medicine_brand_id} className="bg-white p-2 rounded-lg border text-[10px]">
            <div className="flex justify-between font-bold">
              <span>{line.brand_name}</span>
              <button type="button" onClick={() => setLines((p) => p.filter((_, i) => i !== idx))}>
                <Trash2 className="w-3 h-3 text-red-400" />
              </button>
            </div>
            <input
              className="w-full mt-1 border rounded px-1 py-0.5"
              value={line.dosage}
              onChange={(e) =>
                setLines((p) => p.map((x, i) => (i === idx ? { ...x, dosage: e.target.value } : x)))
              }
            />
            <input
              className="w-full mt-1 border rounded px-1 py-0.5"
              value={line.duration}
              onChange={(e) =>
                setLines((p) => p.map((x, i) => (i === idx ? { ...x, duration: e.target.value } : x)))
              }
            />
            <button
              type="button"
              onClick={() => addLineToOrder(line.medicine_brand_id, line.brand_name ?? 'Medicine')}
              className="mt-1 w-full py-1 bg-emerald-600 text-white rounded text-[10px] font-bold flex items-center justify-center gap-1"
            >
              <ShoppingCart className="w-3 h-3" /> Add to Order
            </button>
          </li>
        ))}
      </ul>

      {validationMsg && (
        <p className={`text-[10px] px-3 py-1 flex items-center gap-1 ${blockRx ? 'text-red-600' : 'text-emerald-600'}`}>
          {blockRx ? <AlertTriangle className="w-3 h-3" /> : <Check className="w-3 h-3" />}
          {validationMsg}
        </p>
      )}

      <button type="button" onClick={validateAndSubmit} className="m-2 py-2 bg-[#003d9b] text-white rounded-lg text-xs font-bold">
        Validate &amp; Add Rx
      </button>
    </div>
  );
};
