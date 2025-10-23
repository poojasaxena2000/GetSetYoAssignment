import { useEffect, useRef, useState } from 'react'

// In-memory cache map for successful responses
const cache = new Map()

export default function useFetch(url) {
  const [data, setData] = useState(() => cache.get(url) ?? null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(!cache.has(url) && !!url)
  const abortRef = useRef(null)

  async function doFetch(signal) {
    if (!url) return
    if (cache.has(url)) {
      setData(cache.get(url))
      setLoading(false)
      setError(null)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const res = await fetch(url, { signal })
      if (!res.ok) throw new Error('Network response was not ok')
      const json = await res.json()
      cache.set(url, json)
      setData(json)
      setError(null)
    } catch (err) {
      if (err.name === 'AbortError') return
      setError(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!url) return
    const controller = new AbortController()
    abortRef.current = controller
    if (cache.has(url)) {
      setData(cache.get(url))
      setLoading(false)
      setError(null)
      return
    }
    doFetch(controller.signal)
    return () => controller.abort()
  }, [url])

  function retry() {
    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller
    cache.delete(url)
    setLoading(true)
    doFetch(controller.signal)
  }

  return { data, error, loading, retry }
}
