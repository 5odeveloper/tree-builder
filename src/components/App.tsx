import { useState } from 'react'
import { v4 as uuid } from 'uuid'
import type { Person, Family, PersonFormData, Tree } from '../types'
import { TreeManager, createTree } from '../store/useTree'
import Sidebar from './Sidebar'
import PedigreeChart from './PedigreeChart'
import PersonList from './PersonList'
import PersonModal from './PersonModal'
import { parseGedcom, exportGedcom } from '../utils/gedcom'

export default function App() {
  const [tree, setTreeState] = useState<Tree | null>(() => {
    TreeManager.load()
    return TreeManager.getTree() || null
  })
  const [activeView, setActiveView] = useState<'pedigree' | 'list'>('pedigree')
  const [selectedPersonId, setSelectedPersonId] = useState<string | undefined>()
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add')
  const [showModal, setShowModal] = useState(false)
  const [rootId, setRootId] = useState<string | undefined>()

  const handleCreateTree = () => {
    const t = createTree('My Family Tree')
    setTreeState(t)
    setActiveView('pedigree')
  }

  const allPersons = tree ? Array.from(tree.persons.values()) : []

  const handleAddPerson = (data: PersonFormData) => {
    if (!tree) return
    const id = uuid()
    const fullName = [data.firstName, data.lastName].filter(Boolean).join(' ')

    const person: Person = {
      id,
      sex: data.sex,
      names: [{ id: uuid(), type: 'given', fullName }],
      birthDate: data.birthDate,
      birthPlace: data.birthPlace,
      deathDate: data.deathDate,
      deathPlace: data.deathPlace,
      occupation: data.occupation,
      notes: data.notes,
      spouseIds: [],
      events: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }

    const newPersons = new Map(tree.persons)
    newPersons.set(id, person)

    const newFamilies = new Map(tree.families)
    if (data.fatherId || data.motherId) {
      const family: Family = {
        id: uuid(),
        husbandId: data.fatherId,
        wifeId: data.motherId,
        childIds: [id],
        createdAt: Date.now(),
      }
      newFamilies.set(family.id, family)
    }

    if (data.spouseId) {
      const spouse = newPersons.get(data.spouseId)
      if (spouse) newPersons.set(data.spouseId, { ...spouse, spouseIds: [...spouse.spouseIds, id] })
    }

    const updated: Tree = {
      ...tree,
      persons: newPersons,
      families: newFamilies,
      rootPersonId: rootId || id,
      updatedAt: Date.now(),
    }

    TreeManager.updateTree(updated)
    setTreeState(updated)
    setRootId(updated.rootPersonId)
    setShowModal(false)
    setSelectedPersonId(id)
    setModalMode('edit')
  }

  const handleEditPerson = (data: PersonFormData) => {
    if (!tree || !selectedPersonId) return
    const p = tree.persons.get(selectedPersonId)
    if (!p) return
    const fullName = [data.firstName, data.lastName].filter(Boolean).join(' ')
    const updated: Person = {
      ...p,
      sex: data.sex,
      names: p.names.length > 0 ? [{ ...p.names[0], fullName }] : [{ id: uuid(), type: 'given', fullName }],
      birthDate: data.birthDate,
      birthPlace: data.birthPlace,
      deathDate: data.deathDate,
      deathPlace: data.deathPlace,
      occupation: data.occupation,
      notes: data.notes,
      updatedAt: Date.now(),
    }
    const newPersons = new Map(tree.persons)
    newPersons.set(selectedPersonId, updated)
    const newTree = { ...tree, persons: newPersons, updatedAt: Date.now() }
    TreeManager.updateTree(newTree)
    setTreeState(newTree)
    setShowModal(false)
  }

  const handleDeletePerson = () => {
    if (!tree || !selectedPersonId) return
    const newPersons = new Map(tree.persons)
    newPersons.delete(selectedPersonId)
    const newTree = { ...tree, persons: newPersons, updatedAt: Date.now() }
    TreeManager.updateTree(newTree)
    setTreeState(newTree)
    setShowModal(false)
    setSelectedPersonId(undefined)
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.ged,.gedcom'
    input.onchange = async (e: any) => {
      const file = e.target.files?.[0]
      if (!file || !tree) return
      const content = await file.text()
      const { persons } = parseGedcom(content)
      const newPersons = new Map(tree.persons)
      for (const gp of persons) {
        const id = uuid()
        newPersons.set(id, {
          id,
          sex: (gp.sex as any) || 'U',
          names: [{ id: uuid(), type: 'given', fullName: gp.names?.[0]?.fullName || 'Unknown' }],
          birthDate: gp.birthDate,
          birthPlace: gp.birthPlace,
          deathDate: gp.deathDate,
          deathPlace: gp.deathPlace,
          spouseIds: [],
          events: gp.events.map(e => ({ id: uuid(), eventType: 'OTHER', ...e })),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        })
      }
      const newTree = { ...tree, persons: newPersons, updatedAt: Date.now() }
      TreeManager.updateTree(newTree)
      setTreeState(newTree)
      alert(`Imported ${persons.length} persons`)
    }
    input.click()
  }

  const handleExport = () => {
    if (!tree) return
    const ged = exportGedcom(tree.persons, tree.families)
    const blob = new Blob([ged], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${tree.name}.ged`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!tree) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-6xl mb-4">🌳</div>
          <h1 className="text-3xl font-bold text-white mb-2">Family Tree Builder</h1>
          <p className="text-slate-400 mb-8 text-sm">Build your tree · Visualize relationships · Import & export GEDCOM</p>
          <button onClick={handleCreateTree}
            className="px-6 py-3 rounded-xl bg-emerald-500 text-white font-semibold hover:bg-emerald-600 transition">
            Create Your First Tree
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen" style={{ direction: 'ltr' }}>
      <Sidebar
        tree={tree}
        activeView={activeView}
        onViewChange={v => setActiveView(v as 'pedigree' | 'list')}
        personCount={allPersons.length}
        onImport={handleImport}
        onExport={handleExport}
      />
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 bg-white border-b">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-700">{tree.name}</h2>
            {rootId && tree.persons.get(rootId) && (
              <span className="text-xs text-slate-400">· {tree.persons.get(rootId)?.names?.[0]?.fullName}</span>
            )}
          </div>
          <button onClick={() => { setModalMode('add'); setSelectedPersonId(undefined); setShowModal(true) }}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700">
            + Add Person
          </button>
        </div>
        <div className="flex-1 overflow-hidden">
          {activeView === 'pedigree' ? (
            <PedigreeChart
              tree={tree}
              rootId={rootId || tree.rootPersonId}
              onSelectPerson={id => { setSelectedPersonId(id); setModalMode('edit'); setShowModal(true) }}
            />
          ) : (
            <PersonList
              persons={allPersons}
              onSelect={id => { setSelectedPersonId(id); setModalMode('edit'); setShowModal(true) }}
              onAdd={() => { setModalMode('add'); setSelectedPersonId(undefined); setShowModal(true) }}
            />
          )}
        </div>
      </main>
      {showModal && (
        <PersonModal
          mode={modalMode}
          person={selectedPersonId ? tree?.persons.get(selectedPersonId) : undefined}
          allPersons={allPersons}
          onSave={modalMode === 'add' ? handleAddPerson : handleEditPerson}
          onDelete={modalMode === 'edit' ? handleDeletePerson : undefined}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}