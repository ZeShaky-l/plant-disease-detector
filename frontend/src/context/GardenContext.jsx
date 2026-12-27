import { createContext, useContext, useRef, useState } from 'react'

const GardenContext = createContext(null)
const storageKey = 'plantcare.garden.v1'

function readRecords() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(data?.plants) && Array.isArray(data?.history)) return data
  } catch {
    // Browser storage can be disabled or cleared.
  }
  return { plants: [], history: [] }
}

export function GardenProvider({ children }) {
  const [records, setRecords] = useState(readRecords)
  const current = useRef(records)

  function save(next) {
    current.current = next
    setRecords(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      return true
    } catch {
      return false
    }
  }

  function addPlant(plant, diagnosis) {
    const existing = current.current
    return save({
      plants: [{ ...plant, id: crypto.randomUUID(), diagnosis }, ...existing.plants],
      history: existing.history,
    })
  }

  function addDiagnosis(diagnosis, plantId) {
    const existing = current.current
    return save({
      history: [diagnosis, ...existing.history].slice(0, 20),
      plants: existing.plants.map((plant) => plant.id === plantId ? { ...plant, diagnosis } : plant),
    })
  }

  return <GardenContext.Provider value={{ ...records, addPlant, addDiagnosis }}>{children}</GardenContext.Provider>
}

export function useGarden() {
  return useContext(GardenContext)
}
