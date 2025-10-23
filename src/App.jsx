import React from 'react'
import FilterableList from './components/FilterableList'
import PostList from './components/PostList'
import PaginatedList from './components/PaginatedList'

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <FilterableList />
        <div className="grid md:grid-cols-2 gap-4">
          <PostList />
          <PaginatedList />
        </div>
      </div>
    </div>
  )
}
