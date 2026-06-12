/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  Search,
  Pill,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  FlaskConical,
  ShoppingBag,
  X,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import * as medicineService from '../../services/medicineService';
import type { DimsBrand, DimsGeneric, DimsInteraction, PrescriptionLineItem } from '../../types/dims';

type Tab = 'search' | 'classes' | 'checker' | 'basket';

export const DIMSPage: React.FC = () => {
  const { addToast } = useApp();
  const [tab, setTab] = useState<Tab>('search');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<DimsBrand[]>([]);
  const [drugClasses, setDrugClasses] = useState<string[]>([]);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [classMedicines, setClassMedicines] = useState<DimsGeneric[]>([]);
  const [detail, setDetail] = useState<DimsGeneric | null>(null);
  const [brandDetail, setBrandDetail] = useState<DimsBrand | null>(null);
  const [alternatives, setAlternatives] = useState<DimsBrand[]>([]);
  const [checkerIds, setCheckerIds] = useState<number[]>([]);
  const [interactions, setInteractions] = useState<DimsInteraction[]>([]);
  const [basket, setBasket] = useState<PrescriptionLineItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [catalogStats, setCatalogStats] = useState<{ generics: number; brands: number } | null>(null);

  useEffect(() => {
    medicineService.listDrugClasses().then(setDrugClasses).catch(() => {});
    medicineService.getCatalogStats().then((s) => setCatalogStats({ generics: s.generics, brands: s.brands })).catch(() => {});
  }, []);

  const runSearch = useCallback(async () => {
    if (query.trim().length < 2) {
      addToast('Type at least 2 characters.', 'info');
      return;
    }
    setLoading(true);
    setDetail(null);
    setBrandDetail(null);
    try {
      setResults(await medicineService.searchMedicines(query));
    } catch (e) {
      addToast(e instanceof Error ? e.message : 'Search failed', 'error');
    } finally {
      setLoading(false);
    }
  }, [query, addToast]);

  const openBrand = async (id: number) => {
    try {
      const brand = await medicineService.getBrandDetail(id);
      setBrandDetail(brand);
      setAlternatives((brand as DimsBrand & { alternatives?: DimsBrand[] }).alternatives ?? []);
      if (brand.medicine?.id) {
        const gen = await medicineService.getGenericDetail(brand.medicine.id);
        setDetail(gen);
      }
    } catch (e) {
      addToast(e instanceof Error ? e.message : 'Could not load details', 'error');
    }
  };

  const loadClass = async (cls: string) => {
    setSelectedClass(cls);
    setLoading(true);
    try {
      setClassMedicines(await medicineService.getMedicinesByClass(cls));
    } catch (e) {
      addToast(e instanceof Error ? e.message : 'Failed to load class', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleChecker = (id: number) => {
    setCheckerIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const runInteractionCheck = async () => {
    if (checkerIds.length < 2) {
      addToast('Select at least 2 medicines.', 'info');
      return;
    }
    setInteractions(await medicineService.checkInteractions(checkerIds));
    addToast('Interaction analysis complete.', 'success');
  };

  const addToBasket = (brand: DimsBrand) => {
    if (basket.some((b) => b.medicine_brand_id === brand.id)) {
      addToast('Already in prescription basket.', 'info');
      return;
    }
    setBasket((prev) => [
      ...prev,
      {
        medicine_brand_id: brand.id,
        brand_name: brand.brand_name,
        generic_name: brand.medicine?.generic_name ?? '',
        strength: brand.strength,
        dosage: '1 tablet',
        duration: '7 days',
        instructions: 'After food',
      },
    ]);
    addToast(`${brand.brand_name} added to basket.`, 'success');
    setTab('basket');
  };

  const validateBasket = async () => {
    if (basket.length === 0) return;
    const v = await medicineService.validatePrescription(basket);
    setInteractions(v.interactions);
    setTab('checker');
    if (!v.safe) {
      addToast(`${v.summary.major_count} major interaction(s) detected!`, 'error');
    } else {
      addToast('Prescription basket is safe to proceed.', 'success');
    }
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'search', label: 'Search', icon: <Search className="w-4 h-4" /> },
    { id: 'classes', label: 'Drug classes', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'checker', label: 'Interactions', icon: <FlaskConical className="w-4 h-4" /> },
    { id: 'basket', label: `Rx basket (${basket.length})`, icon: <ShoppingBag className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#f9f9ff] pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-6">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-[#003d9b] flex items-center gap-2">
            <Pill className="w-7 h-7" />
            DIMS — Drug Information Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Bangladesh medicine database: brands, generics, monographs, interactions, prescription safety.
            {catalogStats && (
              <span className="ml-2 text-[#003d9b] font-semibold">
                · {catalogStats.generics} generics · {catalogStats.brands} brands
              </span>
            )}
          </p>
        </header>

        <nav className="flex flex-wrap gap-2 mb-6">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                tab === t.id ? 'bg-[#003d9b] text-white' : 'bg-white border border-gray-200 text-gray-600'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </nav>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {tab === 'search' && (
              <>
                <div className="flex gap-2">
                  <div className="flex-1 flex items-center gap-2 border rounded-xl px-3 py-2 bg-white">
                    <Search className="w-4 h-4 text-gray-400" />
                    <input
                      className="flex-1 outline-none text-sm"
                      placeholder="Brand, generic, manufacturer..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && runSearch()}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={runSearch}
                    disabled={loading}
                    className="px-5 py-2 bg-[#003d9b] text-white rounded-xl font-semibold text-sm"
                  >
                    Search
                  </button>
                </div>
                <ul className="space-y-2">
                  {results.map((m) => (
                    <li
                      key={m.id}
                      className="p-4 rounded-xl border bg-white hover:border-[#003d9b]/40 cursor-pointer"
                      onClick={() => openBrand(m.id)}
                    >
                      <div className="flex justify-between">
                        <div>
                          <p className="font-bold">{m.brand_name}</p>
                          <p className="text-xs text-gray-500">
                            {m.medicine?.generic_name} · {m.strength} · {m.manufacturer}
                          </p>
                          {m.price_bdt != null && (
                            <p className="text-xs text-emerald-600 mt-1">BDT {m.price_bdt} approx.</p>
                          )}
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-300" />
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {tab === 'classes' && (
              <div className="grid sm:grid-cols-2 gap-3">
                {drugClasses.map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => loadClass(cls)}
                    className={`p-4 rounded-xl border text-left text-sm font-semibold ${
                      selectedClass === cls ? 'border-[#003d9b] bg-blue-50' : 'bg-white'
                    }`}
                  >
                    {cls}
                  </button>
                ))}
                {selectedClass && (
                  <div className="sm:col-span-2 space-y-2 mt-2">
                    {classMedicines.map((g) => (
                      <div key={g.id} className="p-3 bg-white rounded-xl border">
                        <p className="font-bold text-[#003d9b]">{g.generic_name}</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {g.brands?.map((b) => (
                            <button
                              key={b.id}
                              type="button"
                              className="text-xs px-2 py-1 bg-gray-100 rounded-lg"
                              onClick={() => openBrand(b.id)}
                            >
                              {b.brand_name}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'checker' && (
              <>
                <p className="text-sm text-gray-600">Select medicines from search results, then check interactions.</p>
                <div className="flex flex-wrap gap-2">
                  {results.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleChecker(m.id)}
                      className={`text-xs px-3 py-1.5 rounded-full border ${
                        checkerIds.includes(m.id) ? 'bg-[#003d9b] text-white' : 'bg-white'
                      }`}
                    >
                      {m.brand_name}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={runInteractionCheck}
                  className="w-full py-3 bg-[#003d9b] text-white rounded-xl font-semibold text-sm"
                >
                  Analyze {checkerIds.length} medicines
                </button>
                <InteractionList items={interactions} />
              </>
            )}

            {tab === 'basket' && (
              <>
                {basket.length === 0 ? (
                  <p className="text-sm text-gray-500">Add medicines from search details.</p>
                ) : (
                  <ul className="space-y-3">
                    {basket.map((item, idx) => (
                      <li key={item.medicine_brand_id} className="p-4 bg-white rounded-xl border space-y-2">
                        <div className="flex justify-between">
                          <span className="font-bold">{item.brand_name}</span>
                          <button type="button" onClick={() => setBasket((p) => p.filter((_, i) => i !== idx))}>
                            <X className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>
                        <input
                          className="w-full text-xs border rounded-lg px-2 py-1"
                          value={item.dosage}
                          onChange={(e) =>
                            setBasket((p) =>
                              p.map((x, i) => (i === idx ? { ...x, dosage: e.target.value } : x))
                            )
                          }
                          placeholder="Dosage"
                        />
                        <input
                          className="w-full text-xs border rounded-lg px-2 py-1"
                          value={item.duration}
                          onChange={(e) =>
                            setBasket((p) =>
                              p.map((x, i) => (i === idx ? { ...x, duration: e.target.value } : x))
                            )
                          }
                          placeholder="Duration"
                        />
                      </li>
                    ))}
                  </ul>
                )}
                <button
                  type="button"
                  onClick={validateBasket}
                  disabled={basket.length === 0}
                  className="w-full py-3 border-2 border-[#003d9b] text-[#003d9b] rounded-xl font-semibold text-sm disabled:opacity-40"
                >
                  <ShieldAlert className="w-4 h-4 inline mr-2" />
                  Validate prescription safety
                </button>
              </>
            )}
          </div>

          <aside className="space-y-4">
            {brandDetail && (
              <div className="bg-white rounded-2xl border p-5 shadow-sm">
                <h3 className="font-bold text-lg">{brandDetail.brand_name}</h3>
                <p className="text-sm text-gray-500">{brandDetail.medicine?.generic_name}</p>
                <dl className="mt-4 text-xs space-y-1 text-gray-600">
                  <div><dt className="font-semibold inline">Form: </dt>{brandDetail.dosage_form}</div>
                  <div><dt className="font-semibold inline">Strength: </dt>{brandDetail.strength}</div>
                  <div><dt className="font-semibold inline">Maker: </dt>{brandDetail.manufacturer}</div>
                  {brandDetail.pack_size && <div><dt className="font-semibold inline">Pack: </dt>{brandDetail.pack_size}</div>}
                </dl>
                <button
                  type="button"
                  onClick={() => addToBasket(brandDetail)}
                  className="mt-4 w-full py-2 bg-[#003d9b] text-white rounded-xl text-sm font-semibold"
                >
                  Add to Rx basket
                </button>
                {alternatives.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-bold text-gray-500 mb-2">Alternative brands</p>
                    {alternatives.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        className="block text-xs text-[#003d9b] mb-1"
                        onClick={() => openBrand(a.id)}
                      >
                        {a.brand_name} ({a.strength})
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {detail && (
              <div className="bg-white rounded-2xl border p-5 shadow-sm max-h-[70vh] overflow-y-auto">
                <h3 className="font-bold text-[#003d9b]">{detail.generic_name}</h3>
                <p className="text-xs text-gray-500 mb-3">{detail.drug_class} · ATC {detail.atc_code}</p>
                <Monograph label="Indications" text={detail.indications} />
                <Monograph label="Contraindications" text={detail.contraindications} />
                <Monograph label="Adult dose" text={detail.dosage_adult} />
                <Monograph label="Pediatric dose" text={detail.dosage_pediatric} />
                <Monograph label="Side effects" text={detail.side_effects} />
                <Monograph label="Precautions" text={detail.precautions} />
                <Monograph label="Storage" text={detail.storage} />
                <p className="text-xs mt-2">
                  Pregnancy: <strong>{detail.pregnancy_category}</strong> · Lactation:{' '}
                  {detail.lactation_safe ? 'Generally safe' : 'Caution'}
                </p>
                {detail.interactions && detail.interactions.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-bold text-amber-700">Known interactions</p>
                    {detail.interactions.map((ix, i) => (
                      <p key={i} className="text-[10px] text-gray-600 mt-1">
                        {ix.with_generic}: {ix.description}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

const Monograph: React.FC<{ label: string; text?: string }> = ({ label, text }) =>
  text ? (
    <div className="mb-2">
      <p className="text-[10px] font-bold uppercase text-gray-400">{label}</p>
      <p className="text-xs text-gray-700">{text}</p>
    </div>
  ) : null;

const InteractionList: React.FC<{ items: DimsInteraction[] }> = ({ items }) => {
  if (!items.length) return null;
  return (
    <div className="space-y-2 mt-4">
      {items.map((ix, i) => (
        <div
          key={i}
          className={`p-4 rounded-xl border flex gap-3 ${
            ix.severity === 'major' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'
          }`}
        >
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <div>
            <p className="font-semibold text-sm">{ix.conflict}</p>
            <p className="text-xs text-gray-600 mt-1">{ix.description}</p>
            {ix.recommendation && <p className="text-xs text-[#003d9b] mt-1">{ix.recommendation}</p>}
            <span className="text-[10px] uppercase font-bold">{ix.severity}</span>
          </div>
        </div>
      ))}
    </div>
  );
};
