export const DISTRICTS = [
  "Anantapur",
  "Chittoor",
  "East Godavari",
  "Guntur",
  "Krishna",
  "Kurnool",
  "Nellore",
  "Prakasam",
  "Srikakulam",
  "Visakhapatnam",
  "Vizianagaram",
  "West Godavari",
  "YSR Kadapa",
]

export const DIVISIONS = [
  "Anantapur",
  "Chittoor",
  "Eluru",
  "Guntur",
  "Kakinada",
  "Kurnool",
  "Nellore",
  "Rajahmundry",
  "Tirupati",
  "Vijayawada",
  "Visakhapatnam",
  "Vizianagaram",
]

export const MANDALS = [
  "Adoni",
  "Machilipatnam",
  "Bantumilli",
  "Mopidevi",
  "Movva",
  "Vuyyuru",
  "Nidadavole",
  "Kovvur",
  "Tadepalligudem",
  "Bhimadole",
  "Bhimavaram",
  "Palacole",
]

export function monthList(back = 12): string[] {
  const out: string[] = []
  const now = new Date()
  for (let i = 0; i < back; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    out.push(
      d.toLocaleString("en-US", {
        month: "short",
        year: "numeric",
      }),
    )
  }
  return out
}
