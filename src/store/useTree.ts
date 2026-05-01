import { v4 as uuid } from 'uuid'
import type { Tree } from '../types'

const STORAGE_KEY = 'fifty-trees'

function deserializeTrees(raw: any): Map<string, Tree> {
  const trees = new Map<string, Tree>()
  if (!raw?.trees) return trees
  for (const [id, t] of Object.entries(raw.trees)) {
    const tree = t as Tree
    trees.set(id, {
      ...tree,
      persons: new Map(Object.entries((tree as any).persons || {})),
      families: new Map(Object.entries((tree as any).families || {})),
    })
  }
  return trees
}

class TreeManagerClass {
  private trees: Map<string, Tree> = new Map()
  private _activeTreeId?: string

  load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      this.trees = deserializeTrees(raw)
      this._activeTreeId = raw.activeTreeId
    } catch (e) { /* ignore */ }
  }

  save() {
    const treesObj: Record<string, any> = {}
    for (const [id, t] of this.trees) {
      treesObj[id] = { ...t, persons: Object.fromEntries(t.persons), families: Object.fromEntries(t.families) }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ trees: treesObj, activeTreeId: this._activeTreeId }))
  }

  getTree(): Tree | undefined {
    return this._activeTreeId ? this.trees.get(this._activeTreeId) : undefined
  }

  getTrees(): Tree[] {
    return Array.from(this.trees.values())
  }

  getActiveTreeId(): string | undefined {
    return this._activeTreeId
  }

  setActiveTree(id: string) {
    this._activeTreeId = id
    this.save()
  }

  createTree(name: string): Tree {
    const tree: Tree = { id: uuid(), name, persons: new Map(), families: new Map(), createdAt: Date.now(), updatedAt: Date.now() }
    this.trees.set(tree.id, tree)
    this._activeTreeId = tree.id
    this.save()
    return tree
  }

  updateTree(tree: Tree) {
    this.trees.set(tree.id, tree)
    this.save()
  }
}

export const TreeManager = new TreeManagerClass()

// Local state helper (simple, no context needed for sandbox)
let _tree: Tree | null = null

export function getTree(): Tree | null {
  if (!_tree) {
    TreeManager.load()
    _tree = TreeManager.getTree() || null
  }
  return _tree
}

export function setTree(tree: Tree) {
  _tree = tree
  TreeManager.updateTree(tree)
}

export function createTree(name: string): Tree {
  _tree = TreeManager.createTree(name)
  return _tree
}

export { uuid }