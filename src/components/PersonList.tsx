import { useState } from 'react'
import type { Person } from '../types'

interface PersonListProps {
  persons: Person[]
  onSelect: (id: string) => void
  onAdd: () => void
}

type SortKey = 'name' | 'birth' | 'created'

export default function PersonList({ persons, onSelect, onAdd }: PersonListProps) {
  const [sortKey, setSortKey] = useState<SortKey>('created')
  const [filter, setFilter] = useState('')

  const filtered = persons
    .filter(p => {
      if (!filter) return true
      const name = p.names?.[0]?.fullName || ''
      return name.toLowerCase().includes(filter.toLowerCase())
    })
    .sort((a, b) => {
      if (sortKey === 'name') return (a.names?.[0]?.fullName || '').localeCompare(b.names?.[0]?.fullName || '')
      if (sortKey === 'birth') return (a.birthDate || '').localeCompare(b.birthDate || '')
      return b.createdAt - a.createdAt
    })

  return (
    <div className="flex flex-col h-full">
      <div className="flex gap-2 p-3 border-b bg-white">
        <input
          value={filter}
          onChange={e => setFilter(e.target.value)}
          placeholder="🔍 Search persons..."
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <select value={sortKey} onChange={e => setSortKey(e.target.value as SortKey)} className="border border-slate-300 rounded-lg px-2 py-2 text-sm">
          <option value="created">Newest</option>
          <option value="name">Name A–Z</option>
          <option value="birth">Birth Year</option>
        </select>
        <button onClick={onAdd} className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700">+ Add</button>
      </div>
      <div className="flex-1 overflow-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-slate-400">
            <p className="text-4xl mb-2">🌳</p>
            <p className="text-sm">No persons yet. Add your first person!</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 sticky top-0">
              <tr className="text-left text-slate-500 text-xs">
                <th className="px-4 py-2 font-medium">Name</th>
                <th className="px-4 py-2 font-medium">Gender</th>
                <th className="px-4 py-2 font-medium">Birth</th>
                <th className="px-4 py-2 font-medium">Death</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} onClick={() => onSelect(p.id)} className="border-b border-slate-100 hover:bg-emerald-50 cursor-pointer">
                  <td className="px-4 py-2.5 font-medium text-slate-800">{p.names?.[0]?.fullName || 'Unknown'}</td>
                  <td className="px-4 py-2.5 text-slate-500">{p.sex === 'M' ? '♂' : p.sex === 'F' ? '♀' : '—'}</td>
                  <td className="px-4 py-2.5 text-slate-500">{p.birthDate || '—'}</td>
                  <td className="px-4 py-2.5 text-slate-500">{p.deathDate || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}