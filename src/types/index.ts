export type Gender = 'M' | 'F' | 'U'
export type EventType = 'BIRT' | 'DEAT' | 'MARR' | 'DIV' | 'ADOP' | 'OTHER'

export interface PersonName {
  id: string
  type: 'given' | 'surname' | 'married' | 'aka'
  fullName: string
  sortName?: string
}

export interface PersonEvent {
  id: string
  eventType: EventType
  date?: string
  place?: string
}

export interface Person {
  id: string
  sex: Gender
  names: PersonName[]
  birthDate?: string
  birthPlace?: string
  deathDate?: string
  deathPlace?: string
  occupation?: string
  notes?: string
  photoUrl?: string
  events: PersonEvent[]
  fatherId?: string
  motherId?: string
  spouseIds: string[]
  createdAt: number
  updatedAt: number
}

export interface Family {
  id: string
  husbandId?: string
  wifeId?: string
  childIds: string[]
  marriageDate?: string
  marriagePlace?: string
  createdAt: number
}

export interface Tree {
  id: string
  name: string
  persons: Map<string, Person>
  families: Map<string, Family>
  rootPersonId?: string
  createdAt: number
  updatedAt: number
}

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