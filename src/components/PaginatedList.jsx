import React, { useState, useEffect } from 'react'
import Spinner from './Spinner'

// Mock API with pagination
function mockApi(page = 1, perPage = 4, delay = 500) {
  const all = Array.from({ length: 20 }).map((_, i) => ({
    id: i + 1,
    title: `Item ${i + 1}`,
    body: `This is item ${i + 1}`,
  }))
  const start = (page - 1) * perPage
  const slice = all.slice(start, start + perPage)
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.05) return reject(new Error('Random API failure'))
      resolve({ items: slice, total: all.length, page })
    }, delay)
  })
}

export default function PaginatedList() {
  const [page, setPage] = useState(1)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const perPage = 4
  const [finished, setFinished] = useState(false)

  async function load(p = page) {
    setLoading(true)
    setError(null)
    try {
      const res = await mockApi(p, perPage)
      setItems(prev => [...prev, ...res.items])
      const nextPage = res.page + 1
      setPage(nextPage)
      if (prevCount => prevCount) { /* no-op to keep linter calm */ }
      if ((p * perPage) >= res.total) setFinished(true)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(1) }, [])

  return (
    <div className="p-4 bg-white rounded shadow">
      <h3 className="text-lg font-semibold mb-2">Paginated List</h3>
      <ul className="space-y-2">
        {items.map(it => (
          <li key={it.id} className="p-2 border rounded">{it.title}: {it.body}</li>
        ))}
      </ul>

      {error && <div className="text-red-600 mt-2">Error: {error.message}</div>}

      <div className="mt-4 flex items-center gap-3">
        {loading ? (
          <>
            <Spinner /> Loading...
          </>
        ) : (
          <button
            disabled={finished}
            className={`px-3 py-1 rounded ${finished ? 'bg-gray-300 text-gray-600' : 'bg-indigo-600 text-white'}`}
            onClick={() => load(page)}
          >
            {finished ? 'No more items' : 'Load more'}
          </button>
        )}
      </div>
    </div>
  )
}
