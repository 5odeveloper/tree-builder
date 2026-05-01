import { useState } from 'react'
import type { Person, Gender } from '../types'

export interface PersonFormData {
  firstName: string
  lastName?: string
  sex: Gender
  birthDate?: string
  birthPlace?: string
  deathDate?: string
  deathPlace?: string
  occupation?: string
  notes?: string
  fatherId?: string
  motherId?: string
  spouseId?: string
}

interface PersonModalProps {
  person?: Person
  allPersons: Person[]
  mode: 'add' | 'edit'
  onSave: (data: PersonFormData) => void
  onDelete?: () => void
  onClose: () => void
}

export default function PersonModal({ person, allPersons, mode, onSave, onDelete, onClose }: PersonModalProps) {
  const [firstName, setFirstName] = useState(person?.names?.[0]?.fullName?.split(' ')[0] || '')
  const [lastName, setLastName] = useState(person?.names?.[0]?.fullName?.split(' ').slice(1).join(' ') || '')
  const [sex, setSex] = useState<Gender>(person?.sex || 'U')
  const [birthDate, setBirthDate] = useState(person?.birthDate || '')
  const [birthPlace, setBirthPlace] = useState(person?.birthPlace || '')
  const [deathDate, setDeathDate] = useState(person?.deathDate || '')
  const [deathPlace, setDeathPlace] = useState(person?.deathPlace || '')
  const [occupation, setOccupation] = useState(person?.occupation || '')
  const [notes, setNotes] = useState(person?.notes || '')
  const [fatherId, setFatherId] = useState('')
  const [motherId, setMotherId] = useState('')
  const [spouseId, setSpouseId] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({ firstName, lastName, sex, birthDate, birthPlace, deathDate, deathPlace, occupation, notes, fatherId: fatherId || undefined, motherId: motherId || undefined, spouseId: spouseId || undefined })
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold text-slate-800">{mode === 'add' ? 'Add Person' : 'Edit Person'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">First Name *</label>
              <input value={firstName} onChange={e => setFirstName(e.target.value)} required className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Last Name</label>
              <input value={lastName} onChange={e => setLastName(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Gender</label>
            <div className="flex gap-2">
              {(['M', 'F', 'U'] as Gender[]).map(g => (
                <button key={g} type="button" onClick={() => setSex(g)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${sex === g ? 'bg-emerald-100 border-emerald-400 text-emerald-700' : 'border-slate-300 text-slate-500'}`}>
                  {g === 'M' ? '♂ Male' : g === 'F' ? '♀ Female' : '? Unknown'}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Birth Date</label>
              <input value={birthDate} onChange={e => setBirthDate(e.target.value)} placeholder="e.g. 15 Apr 1850" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Birth Place</label>
              <input value={birthPlace} onChange={e => setBirthPlace(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Death Date</label>
              <input value={deathDate} onChange={e => setDeathDate(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Death Place</label>
              <input value={deathPlace} onChange={e => setDeathPlace(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Occupation</label>
            <input value={occupation} onChange={e => setOccupation(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          {mode === 'add' && (
            <div className="border-t pt-3">
              <p className="text-xs font-medium text-slate-500 mb-2">Relationships (optional)</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Father</label>
                  <select value={fatherId} onChange={e => setFatherId(e.target.value)} className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm">
                    <option value="">— None —</option>
                    {allPersons.filter(p => p.sex === 'M').map(p => (
                      <option key={p.id} value={p.id}>{p.names?.[0]?.fullName || 'Unknown'}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Mother</label>
                  <select value={motherId} onChange={e => setMotherId(e.target.value)} className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm">
                    <option value="">— None —</option>
                    {allPersons.filter(p => p.sex === 'F').map(p => (
                      <option key={p.id} value={p.id}>{p.names?.[0]?.fullName || 'Unknown'}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-2">
                <label className="block text-xs text-slate-400 mb-1">Spouse</label>
                <select value={spouseId} onChange={e => setSpouseId(e.target.value)} className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm">
                  <option value="">— None —</option>
                  {allPersons.map(p => (
                    <option key={p.id} value={p.id}>{p.names?.[0]?.fullName || 'Unknown'}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
          <div className="flex gap-2 pt-2">
            {mode === 'edit' && onDelete && (
              <button type="button" onClick={onDelete} className="px-4 py-2 rounded-lg text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100">Delete</button>
            )}
            <button type="submit" className="flex-1 px-4 py-2 rounded-lg text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700">
              {mode === 'add' ? 'Add Person' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}