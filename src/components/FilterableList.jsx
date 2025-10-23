import React, { useEffect, useMemo, useState, useRef } from 'react'
import { items as mockItems } from '../data/mockItems'
import Spinner from './Spinner'

/* Helpers to read/write URL query params */
function readFiltersFromUrl() {
  const qs = new URLSearchParams(window.location.search)
  return {
    q: qs.get('q') || '',
    category: qs.get('category') || 'All',
    min: qs.get('min') ? Number(qs.get('min')) : null,
    max: qs.get('max') ? Number(qs.get('max')) : null,
  }
}

function writeFiltersToUrl({ q, category, min, max }) {
  const qs = new URLSearchParams()
  if (q) qs.set('q', q)
  if (category && category !== 'All') qs.set('category', category)
  if (typeof min === 'number' && !Number.isNaN(min)) qs.set('min', String(min))
  if (typeof max === 'number' && !Number.isNaN(max)) qs.set('max', String(max))
  const newUrl = `${window.location.pathname}?${qs.toString()}`
  window.history.replaceState({}, '', newUrl)
}

export default function FilterableList() {
  const [loading, setLoading] = useState(true)
  const [allItems] = useState(mockItems)

  // price bounds
  const priceMin = useMemo(() => Math.min(...allItems.map(i => i.price)), [allItems])
  const priceMax = useMemo(() => Math.max(...allItems.map(i => i.price)), [allItems])

  // initial from url
  const initial = readFiltersFromUrl()
  const [q, setQ] = useState(initial.q)
  const [category, setCategory] = useState(initial.category)
  // For slider we keep numeric values always
  const [minVal, setMinVal] = useState(initial.min ?? priceMin)
  const [maxVal, setMaxVal] = useState(initial.max ?? priceMax)

  // slider refs for computing filled track
  const trackRef = useRef(null)

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 200)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    writeFiltersToUrl({ q, category, min: minVal, max: maxVal })
  }, [q, category, minVal, maxVal])

  const categories = useMemo(() => ['All', ...Array.from(new Set(allItems.map(i => i.category)))], [allItems])

  const filtered = useMemo(() => {
    let res = allItems
    if (q) res = res.filter(i => i.name.toLowerCase().includes(q.toLowerCase()))
    if (category && category !== 'All') res = res.filter(i => i.category === category)
    if (typeof minVal === 'number') res = res.filter(i => i.price >= Number(minVal))
    if (typeof maxVal === 'number') res = res.filter(i => i.price <= Number(maxVal))
    return res
  }, [allItems, q, category, minVal, maxVal])

  /*  slider thumbs don't cross */
  function handleMinChange(v) {
    const val = Number(v)
    setMinVal(Math.min(val, maxVal))
  }
  function handleMaxChange(v) {
    const val = Number(v)
    setMaxVal(Math.max(val, minVal))
  }

  /*  gradient fill for slider track */

  
  const trackStyle = useMemo(() => {
    const range = priceMax - priceMin
    const left = ((minVal - priceMin) / range) * 100
    const right = ((maxVal - priceMin) / range) * 100
    return { background: `linear-gradient(to right, #e5e7eb ${left}%, #4f46e5 ${left}%, #4f46e5 ${right}%, #e5e7eb ${right}%)` }
  }, [minVal, maxVal, priceMin, priceMax])

  return (
    <div className="p-6 bg-gray-50 rounded">
      <h2 className="text-2xl font-bold mb-4">Dynamic Filterable List</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          className="w-full p-2 border rounded md:col-span-2"
          placeholder="Search by name (case-insensitive)"
        />
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          className="w-full p-2 border rounded"
        >
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Price range</label>

        <div className="mb-2 flex gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-600">Min</span>
            <input
              type="number"
              value={minVal}
              onChange={e => handleMinChange(e.target.value)}
              className="w-28 p-2 border rounded"
              min={priceMin}
              max={priceMax}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-600">Max</span>
            <input
              type="number"
              value={maxVal}
              onChange={e => handleMaxChange(e.target.value)}
              className="w-28 p-2 border rounded"
              min={priceMin}
              max={priceMax}
            />
          </div>
          <div className="flex-1 text-sm text-gray-600 flex items-center">
            <span>{minVal} — {maxVal}</span>
          </div>
        </div>

        {/* Double range slider: two overlapping input[type=range] */}
        <div className="relative h-6">
          <div ref={trackRef} className="w-full h-2 rounded overflow-hidden" style={trackStyle}></div>

          {/* lower thumb */}
          <input
            type="range"
            min={priceMin}
            max={priceMax}
            value={minVal}
            onChange={e => handleMinChange(e.target.value)}
            className="range-input"
            style={{ zIndex: 3 }}
          />

          {/* upper thumb */}
          <input
            type="range"
            min={priceMin}
            max={priceMax}
            value={maxVal}
            onChange={e => handleMaxChange(e.target.value)}
            className="range-input"
            style={{ zIndex: 4 }}
          />
        </div>
      </div>

      <div className="mb-4">
        <button
          className="px-3 py-1 rounded bg-gray-200 mr-2"
          onClick={() => {
            setQ('')
            setCategory('All')
            setMinVal(priceMin)
            setMaxVal(priceMax)
          }}
        >
          Clear
        </button>
        <span className="text-sm text-gray-600">{filtered.length} result(s)</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-3 p-8 text-center"><Spinner /> Loading items...</div>
        ) : (
          filtered.map(item => (
            <div key={item.id} className="p-4 bg-white rounded shadow">
              <div className="font-semibold">{item.name}</div>
              <div className="text-sm text-gray-500">{item.category}</div>
              <div className="mt-2">₹{item.price}</div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
