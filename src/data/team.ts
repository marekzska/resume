export type MemberStatus = 'active' | 'invited' | 'suspended'

export type Member = {
  id: string
  name: string
  email: string
  region: string
  quota: number
  status: MemberStatus
  updated: string
}

// Entirely fictional people for the live console demo.
export const team: Member[] = [
  { id: 'm1', name: 'Alena Krupová', email: 'a.krupova@example.com', region: 'Bohemia West', quota: 120, status: 'active', updated: '2026-08-12' },
  { id: 'm2', name: 'Tomáš Hruška', email: 't.hruska@example.com', region: 'Prague', quota: 340, status: 'active', updated: '2026-08-19' },
  { id: 'm3', name: 'Ivana Šimková', email: 'i.simkova@example.com', region: 'Moravia South', quota: 75, status: 'invited', updated: '2026-08-03' },
  { id: 'm4', name: 'Petr Vlach', email: 'p.vlach@example.com', region: 'Bohemia East', quota: 210, status: 'active', updated: '2026-07-28' },
  { id: 'm5', name: 'Lucia Bendová', email: 'l.bendova@example.com', region: 'Moravia North', quota: 0, status: 'suspended', updated: '2026-06-30' },
  { id: 'm6', name: 'Jakub Riečan', email: 'j.riecan@example.com', region: 'Prague', quota: 155, status: 'active', updated: '2026-08-21' },
  { id: 'm7', name: 'Marta Polláková', email: 'm.pollakova@example.com', region: 'Bohemia West', quota: 95, status: 'invited', updated: '2026-08-15' },
]
