// GEDCOM 7.0 Parser
// Parses and exports GEDCOM 7.0 format

export interface GedcomLine {
  level: number
  tag: string
  data: string
  xref?: string
  children: GedcomLine[]
}

export interface GedcomPerson {
  id: string
  xref: string
  names: { type: string; fullName: string; sortName?: string }[]
  sex: string
  birthDate?: string
  birthPlace?: string
  deathDate?: string
  deathPlace?: string
  fatherXref?: string
  motherXref?: string
  spouseFamilyXrefs: string[]
  events: { type: string; date?: string; place?: string }[]
}

export interface GedcomFamily {
  id: string
  xref: string
  husbandXref?: string
  wifeXref?: string
  childXrefs: string[]
  marriageDate?: string
  marriagePlace?: string
}

export function parseGedcom(content: string): { persons: GedcomPerson[]; families: GedcomFamily[] } {
  const lines = content.split(/\r?\n/)
  const parsed: GedcomLine[] = []

  // Parse lines into tree
  for (const raw of lines) {
    const match = raw.match(/^(\d+)\s+(\S+)(?:\s+(@\w+@|.*))?$/)
    if (!match) continue
    const level = parseInt(match[1])
    const tag = match[2]
    let data = match[3] || ''
    const xref = data.startsWith('@') ? data.trim() : undefined
    if (xref) data = ''
    parsed.push({ level, tag, data: data.trim(), xref, children: [] })
  }

  // Build tree (nest children under parent)
  const root: GedcomLine[] = []
  const stack: GedcomLine[] = []
  for (const line of parsed) {
    while (stack.length > line.level) stack.pop()
    if (stack.length === 0) root.push(line)
    else stack[stack.length - 1].children.push(line)
    stack.push(line)
  }

  const persons: GedcomPerson[] = []
  const families: GedcomFamily[] = []
  const xrefMap = new Map<string, GedcomLine>()

  // Index all records by xref
  for (const record of root) {
    if (record.xref) xrefMap.set(record.xref, record)
  }

  for (const record of root) {
    if (record.tag === 'INDI' && record.xref) {
      const p: GedcomPerson = { id: record.xref, xref: record.xref, names: [], sex: 'U', spouseFamilyXrefs: [], events: [] }
      for (const child of record.children) {
        switch (child.tag) {
          case 'NAME':
            p.names.push({ type: child.data.includes('/') ? 'given' : 'aka', fullName: child.data })
            break
          case 'SEX':
            p.sex = child.data
            break
          case 'BIRT':
            for (const c of child.children) {
              if (c.tag === 'DATE') p.birthDate = c.data
              if (c.tag === 'PLAC') p.birthPlace = c.data
            }
            p.events.push({ type: 'BIRT', date: p.birthDate, place: p.birthPlace })
            break
          case 'DEAT':
            for (const c of child.children) {
              if (c.tag === 'DATE') p.deathDate = c.data
              if (c.tag === 'PLAC') p.deathPlace = c.data
            }
            p.events.push({ type: 'DEAT', date: p.deathDate, place: p.deathPlace })
            break
          case 'FAMC':
            p.fatherXref = child.data.replace('@', '').replace('@', '') // primary family
            break
          case 'FAMS':
            p.spouseFamilyXrefs.push(child.data.replace(/@/g, ''))
            break
        }
      }
      persons.push(p)
    }

    if (record.tag === 'FAM' && record.xref) {
      const f: GedcomFamily = { id: record.xref, xref: record.xref, childXrefs: [] }
      for (const child of record.children) {
        switch (child.tag) {
          case 'HUSB': f.husbandXref = child.data.replace(/@/g, ''); break
          case 'WIFE': f.wifeXref = child.data.replace(/@/g, ''); break
          case 'CHIL': f.childXrefs.push(child.data.replace(/@/g, '')); break
          case 'MARR':
            for (const c of child.children) {
              if (c.tag === 'DATE') f.marriageDate = c.data
              if (c.tag === 'PLAC') f.marriagePlace = c.data
            }
            break
        }
      }
      families.push(f)
    }
  }

  return { persons, families }
}

export function exportGedcom(persons: Map<string, any>, families: Map<string, any>): string {
  const lines: string[] = []
  const addLine = (lvl: number, tag: string, data?: string) =>
    lines.push(`${lvl} ${tag}${data ? ' ' + data : ''}`)

  addLine(0, 'HEAD')
  addLine(1, 'GEDC')
  addLine(2, 'VERS', '7.0')
  addLine(1, 'SCHEMA')
  addLine(2, 'VERS', '7.0')
  addLine(0, 'TRLR')

  // Map persons to xref
  const personIds = Array.from(persons.keys())
  const xrefMap = new Map<string, string>()
  personIds.forEach((id, i) => xrefMap.set(id, `I${i + 1}`))

  // Export persons
  for (const [id, p] of persons) {
    const xref = xrefMap.get(id) || id
    addLine(0, `${xref} INDI`)
    const name = p.names?.[0]?.fullName || 'Unknown'
    addLine(1, `NAME ${name}`)
    addLine(1, `SEX ${p.sex || 'U'}`)
    if (p.birthDate) {
      addLine(1, 'BIRT')
      addLine(2, `DATE ${p.birthDate}`)
    }
    if (p.deathDate) {
      addLine(1, 'DEAT')
      addLine(2, `DATE ${p.deathDate}`)
    }
  }

  // Export families
  let fIdx = 1
  for (const [, f] of families) {
    const fxref = `F${fIdx++}`
    addLine(0, `${fxref} FAM`)
    if (f.husbandId) {
      const hXref = xrefMap.get(f.husbandId) || f.husbandId
      addLine(1, `HUSB @${hXref}@`)
    }
    if (f.wifeId) {
      const wXref = xrefMap.get(f.wifeId) || f.wifeId
      addLine(1, `WIFE @${wXref}@`)
    }
    for (const cid of (f.childIds || [])) {
      const cXref = xrefMap.get(cid) || cid
      addLine(1, `CHIL @${cXref}@`)
    }
    if (f.marriageDate) {
      addLine(1, 'MARR')
      addLine(2, `DATE ${f.marriageDate}`)
    }
  }

  return lines.join('\n')
}