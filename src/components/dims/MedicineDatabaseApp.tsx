/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import * as medicineService from '../../services/medicineService';
import type { CatalogItem } from '../../services/medicineService';
import * as cartService from '../../services/cartService';

const CATEGORY_COLORS: Record<string, string> = {
  Antibiotic: '#0d9488', Analgesic: '#d97706', NSAID: '#ea580c',
  Antihypertensive: '#dc2626', Antidiabetic: '#7c3aed', Cardiovascular: '#b91c1c',
  Respiratory: '#2563eb', Gastrointestinal: '#ca8a04', Other: '#64748b',
};

type SearchType = 'generic' | 'brand' | 'class';

function SkeletonCard() {
  return (
    <div className="border rounded-xl p-4 bg-white animate-pulse">
      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
      <div className="h-3 bg-gray-100 rounded w-1/2" />
    </div>
  );
}

export default function MedicineDatabaseApp() {
  const { isAuthenticated, openAuth, addToast, refreshCart, setCartOpen } = useApp();
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [searchType, setSearchType] = useState<SearchType>('generic');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selected, setSelected] = useState<CatalogItem | null>(null);
  const [qtyMap, setQtyMap] = useState<Record<number, number>>({});
  const cacheRef = useRef<Map<string, CatalogItem[]>>(new Map());

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setPage(1);
    setCatalog([]);
    cacheRef.current.clear();
  }, [debouncedSearch, categoryFilter, searchType]);

  const loadCatalog = useCallback(async () => {
    const cacheKey = `${searchType}:${debouncedSearch}:${categoryFilter}:${page}`;
    const cached = cacheRef.current.get(cacheKey);
    if (cached) {
      setCatalog((prev) => (page === 1 ? cached : [...prev, ...cached]));
      return;
    }

    setLoading(true);
    setLoadError(null);
    const startTime = performance.now();
    console.log('[MEDICINE] Search query:', debouncedSearch, '| Type:', searchType);
    try {
      let items: CatalogItem[] = [];
      let pagination = { total: 0, last_page: 1 };

      if (debouncedSearch.length >= 2 && searchType === 'brand') {
        const data = await medicineService.searchMedicinesPaginated(debouncedSearch, {
          type: 'brand',
          page,
          per_page: 20,
          drugClass: categoryFilter !== 'All' ? categoryFilter : undefined,
        });
        items = data.medicines.map((m, i) => ({
          id: (m.id as number) ?? i,
          generic: (m.generic_name as string) ?? (m.brand_name as string) ?? '—',
          category: (m.drug_class as string) ?? 'Other',
          generic_group: (m.drug_class as string) ?? 'General',
          indications: [],
          requiresPrescription: !m.is_otc,
          variants: [{
            id: m.id as number,
            brand: (m.brand_name as string) ?? '',
            strength: (m.strength as string) ?? '',
            form: 'Tablet',
            company: (m.manufacturer as string) ?? '',
            price_bdt: (m.price_bdt as number) ?? 0,
          }],
          min_price_bdt: (m.price_bdt as number) ?? 0,
        }));
        pagination = { total: data.pagination.total, last_page: data.pagination.last_page };
      } else {
        const data = await medicineService.fetchCatalog({
          q: debouncedSearch || undefined,
          class: categoryFilter !== 'All' ? categoryFilter : undefined,
          page,
          per_page: 20,
        });
        items = data.items ?? [];
        pagination = { total: data.total ?? 0, last_page: data.last_page ?? 1 };
      }

      setTotal(pagination.total);
      setLastPage(pagination.last_page);
      setCatalog((prev) => (page === 1 ? items : [...prev, ...items]));

      if (cacheRef.current.size >= 10) {
        const first = cacheRef.current.keys().next().value;
        if (first) cacheRef.current.delete(first);
      }
      cacheRef.current.set(cacheKey, items);
      const endTime = performance.now();
      console.log('[MEDICINE] Results count:', items.length);
      console.log('[MEDICINE] Search time:', Math.round(endTime - startTime), 'ms');
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to load catalog';
      setLoadError(message);
      addToast(message, 'error');
      if (page === 1) {
        setCatalog([]);
        setTotal(0);
      }
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, categoryFilter, page, searchType, addToast]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const categories = useMemo(() => {
    const cats = new Set(catalog.map((g) => g.category));
    return ['All', ...Array.from(cats).sort()];
  }, [catalog]);

  const addToCart = async (brandId: number, brandName: string) => {
    if (!isAuthenticated) {
      openAuth();
      return;
    }
    const qty = qtyMap[brandId] ?? 1;
    try {
      await cartService.addToCart(brandId, qty);
      await refreshCart();
      addToast(`${brandName} added to cart`, 'success');
    } catch (e) {
      addToast(e instanceof Error ? e.message : 'Could not add to cart', 'error');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-[#003d9b] mb-2">Medicine Database (DIMS)</h1>
      <p className="text-sm text-gray-500 mb-6">{total.toLocaleString()} medicines · Live data from API</p>

      {loadError && (
        <div className="mb-6 p-4 rounded-xl border border-red-200 bg-red-50 text-sm text-red-800">{loadError}</div>
      )}

      <div className="flex flex-wrap gap-2 mb-3">
        {(['generic', 'brand', 'class'] as SearchType[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setSearchType(t)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
              searchType === t ? 'bg-[#003d9b] text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {t === 'generic' ? 'Generic' : t === 'brand' ? 'Brand' : 'Class'}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <input
          className="flex-1 min-w-[200px] border rounded-xl px-4 py-2 text-sm"
          placeholder="Search medicines…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="border rounded-xl px-3 py-2 text-sm" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          {categories.map((c) => (
            <option key={c} value={c}>{c === 'All' ? 'All classes' : c}</option>
          ))}
        </select>
        <button type="button" onClick={() => setCartOpen(true)} className="px-4 py-2 bg-[#003d9b] text-white rounded-xl text-sm font-semibold flex items-center gap-2">
          <ShoppingBag className="w-4 h-4" /> Cart
        </button>
      </div>

      {loading && catalog.length === 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : !loadError && total === 0 && !loading ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-lg font-semibold">No medicines found</p>
          <p className="text-sm mt-2">Try a different name or class</p>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {catalog.map((g) => (
              <button
                key={`${g.id}-${g.generic}-${g.variants[0]?.id ?? 0}`}
                type="button"
                onClick={() => setSelected(g)}
                className="text-left border rounded-xl p-4 bg-white hover:border-[#003d9b] hover:shadow-md transition-all"
              >
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-bold text-[#003d9b]">{g.generic}</h3>
                  <span
                    className="text-[10px] font-bold uppercase px-2 py-0.5 rounded"
                    style={{
                      background: (CATEGORY_COLORS[g.category] ?? '#64748b') + '22',
                      color: CATEGORY_COLORS[g.category] ?? '#64748b',
                    }}
                  >
                    {g.category}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  {g.variants.length} brands · from BDT {g.min_price_bdt.toFixed(2)}
                </p>
              </button>
            ))}
          </div>

          {page < lastPage && (
            <div className="flex justify-center mt-8">
              <button
                type="button"
                disabled={loading}
                onClick={() => setPage((p) => p + 1)}
                className="px-6 py-2.5 bg-[#003d9b] text-white rounded-xl font-semibold text-sm disabled:opacity-60"
              >
                {loading ? 'Loading…' : 'Load more'}
              </button>
            </div>
          )}
        </>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-[#003d9b]">{selected.generic}</h2>
            <div className="mt-4 space-y-2">
              {selected.variants.map((v) => (
                <div key={v.id} className="flex flex-wrap items-center justify-between gap-2 border rounded-xl p-3">
                  <div>
                    <p className="font-semibold text-sm">{v.brand}</p>
                    <p className="text-xs text-gray-500">{v.strength} · {v.form} · {v.company}</p>
                    <p className="text-sm font-bold text-[#003d9b] mt-1">BDT {v.price_bdt.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setQtyMap((m) => ({ ...m, [v.id]: Math.max(1, (m[v.id] ?? 1) - 1) }))} className="p-1 border rounded">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-sm font-semibold w-6 text-center">{qtyMap[v.id] ?? 1}</span>
                    <button type="button" onClick={() => setQtyMap((m) => ({ ...m, [v.id]: (m[v.id] ?? 1) + 1 }))} className="p-1 border rounded">
                      <Plus className="w-3 h-3" />
                    </button>
                    <button type="button" onClick={() => addToCart(v.id, v.brand)} className="px-3 py-1.5 bg-[#003d9b] text-white rounded-lg text-xs font-semibold">
                      Add to cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setSelected(null)} className="mt-4 w-full py-2 border rounded-lg text-sm">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
