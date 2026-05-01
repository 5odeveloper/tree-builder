import { useRef, useEffect, useCallback } from 'react'
import * as d3 from 'd3'
import type { Person, Tree } from '../types'

interface PedigreeNode {
  id: string
  person: Person
  x: number
  y: number
  fatherNode?: PedigreeNode
  motherNode?: PedigreeNode
  spouseNodes: PedigreeNode[]
}

interface PedigreeChartProps {
  tree: Tree
  rootId?: string
  onSelectPerson: (id: string) => void
}

const NODE_W = 160
const NODE_H = 72
const H_SPACING = 240
const V_SPACING = 140

export default function PedigreeChart({ tree, rootId, onSelectPerson }: PedigreeChartProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const buildNode = useCallback((personId: string, visited = new Set<string>()): PedigreeNode | null => {
    if (!personId || visited.has(personId)) return null
    visited.add(personId)
    const person = tree.persons.get(personId)
    if (!person) return null

    const node: PedigreeNode = { id: personId, person, x: 0, y: 0, spouseNodes: [] }

    for (const family of tree.families.values()) {
      if (family.childIds.includes(personId)) {
        if (family.husbandId) {
          const fn = buildNode(family.husbandId, visited)
          if (fn) node.fatherNode = fn
        }
        if (family.wifeId) {
          const mn = buildNode(family.wifeId, visited)
          if (mn) node.motherNode = mn
        }
        break
      }
    }

    for (const spouseId of person.spouseIds) {
      const sn = buildNode(spouseId, visited)
      if (sn) node.spouseNodes.push(sn)
    }

    return node
  }, [tree])

  const layoutNode = useCallback((node: PedigreeNode, x: number, y: number): void => {
    node.x = x
    node.y = y
    if (node.motherNode) layoutNode(node.motherNode, x - H_SPACING / 2, y + V_SPACING)
    if (node.fatherNode) layoutNode(node.fatherNode, x + H_SPACING / 2, y + V_SPACING)
    let sx = x + H_SPACING
    for (const s of node.spouseNodes) {
      layoutNode(s, sx, y)
      sx += H_SPACING
    }
  }, [])

  const collectNodes = useCallback((node: PedigreeNode, acc: PedigreeNode[] = []): PedigreeNode[] => {
    acc.push(node)
    if (node.motherNode) collectNodes(node.motherNode, acc)
    if (node.fatherNode) collectNodes(node.fatherNode, acc)
    for (const s of node.spouseNodes) collectNodes(s, acc)
    return acc
  }, [])

  const render = useCallback(() => {
    const svg = svgRef.current
    const container = containerRef.current
    if (!svg || !container) return

    const rootEl = d3.select(svg)
    rootEl.selectAll('*').remove()

    const startId = rootId || tree.rootPersonId || Array.from(tree.persons.keys())[0]
    if (!startId) return

    const rootNode = buildNode(startId)
    if (!rootNode) return

    layoutNode(rootNode, 400, 60)
    const allNodes = collectNodes(rootNode)

    const xs = allNodes.map(n => n.x)
    const ys = allNodes.map(n => n.y)
    const minX = Math.min(...xs) - NODE_W / 2
    const maxX = Math.max(...xs) + NODE_W / 2
    const minY = Math.min(...ys) - NODE_H / 2
    const maxY = Math.max(...ys) + NODE_H
    const width = maxX - minX + 100
    const height = maxY - minY + 100

    svg.setAttribute('width', String(Math.max(width, 800)))
    svg.setAttribute('height', String(Math.max(height, 600)))
    svg.setAttribute('viewBox', `${minX - 50} ${minY - 50} ${width} ${height}`)

    const g = rootEl.append('g')
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on('zoom', (event) => g.attr('transform', event.transform))
    rootEl.call(zoom)

    for (const node of allNodes) {
      if (node.motherNode || node.fatherNode) {
        const mother = node.motherNode
        const father = node.fatherNode
        const childX = node.x
        const childY = node.y - NODE_H / 2

        if (mother && father) {
          const motherX = mother.x
          const motherY = mother.y + NODE_H / 2
          const fatherX = father.x
          const fatherY = father.y + NODE_H / 2
          const midX = (motherX + fatherX) / 2
          const midY = motherY + (fatherY - motherY) / 2

          g.append('line').attr('x1', motherX).attr('y1', motherY).attr('x2', midX).attr('y2', midY)
            .attr('stroke', '#94a3b8').attr('stroke-width', 1.5)
          g.append('line').attr('x1', midX).attr('y1', midY).attr('x2', fatherX).attr('y2', fatherY)
            .attr('stroke', '#94a3b8').attr('stroke-width', 1.5)
          g.append('line').attr('x1', midX).attr('y1', midY).attr('x2', childX).attr('y2', childY)
            .attr('stroke', '#94a3b8').attr('stroke-width', 1.5)
        } else if (mother) {
          g.append('line')
            .attr('x1', mother.x).attr('y1', mother.y + NODE_H / 2)
            .attr('x2', childX).attr('y2', childY)
            .attr('stroke', '#94a3b8').attr('stroke-width', 1.5)
        }
      }
    }

    for (const node of allNodes) {
      const person = node.person
      const name = person.names?.[0]?.fullName || 'Unknown'
      const birthDeath = [person.birthDate, person.deathDate].filter(Boolean).join(' – ')
      const sex = person.sex || 'U'
      const bgColor = sex === 'M' ? '#dbeafe' : sex === 'F' ? '#fce7f3' : '#f1f5f9'
      const borderColor = sex === 'M' ? '#3b82f6' : sex === 'F' ? '#ec4899' : '#94a3b8'

      const gNode = g.append('g')
        .attr('transform', `translate(${node.x}, ${node.y})`)
        .attr('cursor', 'pointer')
        .on('click', () => onSelectPerson(node.id))

      gNode.append('rect')
        .attr('x', -NODE_W / 2).attr('y', -NODE_H / 2)
        .attr('width', NODE_W).attr('height', NODE_H)
        .attr('rx', 8)
        .attr('fill', bgColor)
        .attr('stroke', borderColor)
        .attr('stroke-width', 2)

      gNode.append('text')
        .attr('text-anchor', 'middle').attr('y', -8)
        .attr('font-size', '13px').attr('font-weight', '600').attr('fill', '#1e293b')
        .text(name.length > 18 ? name.slice(0, 16) + '…' : name)

      if (birthDeath) {
        gNode.append('text')
          .attr('text-anchor', 'middle').attr('y', 10)
          .attr('font-size', '11px').attr('fill', '#64748b')
          .text(birthDeath.length > 22 ? birthDeath.slice(0, 20) + '…' : birthDeath)
      }

      const icon = sex === 'M' ? '♂' : sex === 'F' ? '♀' : '?'
      gNode.append('text')
        .attr('x', NODE_W / 2 - 14).attr('y', -NODE_H / 2 + 16)
        .attr('font-size', '14px').attr('fill', borderColor)
        .text(icon)
    }
  }, [tree, rootId, buildNode, layoutNode, collectNodes, onSelectPerson])

  useEffect(() => { render() }, [render])

  return (
    <div ref={containerRef} className="w-full h-full overflow-auto bg-slate-50" style={{ minHeight: 500 }}>
      <svg ref={svgRef} className="min-w-full" />
    </div>
  )
}