import type { Tree } from '../types'

interface SidebarProps {
  tree: Tree
  activeView: string
  onViewChange: (v: string) => void
  personCount: number
  onImport: () => void
  onExport: () => void
}

export default function Sidebar({ tree, activeView, onViewChange, personCount, onImport, onExport }: SidebarProps) {
  return (
    <aside className="w-52 bg-slate-800 text-white flex flex-col h-full">
      <div className="p-4 border-b border-slate-700">
        <h1 className="text-sm font-bold truncate">{tree.name}</h1>
        <p className="text-xs text-slate-400 mt-0.5">{personCount} persons</p>
      </div>
      <nav className="flex-1 py-2">
        <button onClick={() => onViewChange('pedigree')}
          className={`w-full text-left px-4 py-2.5 text-sm ${activeView === 'pedigree' ? 'bg-emerald-600' : 'hover:bg-slate-700'}`}>
          📊 Pedigree Chart
        </button>
        <button onClick={() => onViewChange('list')}
          className={`w-full text-left px-4 py-2.5 text-sm ${activeView === 'list' ? 'bg-emerald-600' : 'hover:bg-slate-700'}`}>
          👥 Person List
        </button>
      </nav>
      <div className="p-3 border-t border-slate-700 space-y-2">
        <button onClick={onImport} className="w-full px-3 py-2 rounded bg-slate-700 hover:bg-slate-600 text-xs text-center">📥 Import GEDCOM</button>
        <button onClick={onExport} className="w-full px-3 py-2 rounded bg-slate-700 hover:bg-slate-600 text-xs text-center">📤 Export GEDCOM</button>
      </div>
    </aside>
  )
}