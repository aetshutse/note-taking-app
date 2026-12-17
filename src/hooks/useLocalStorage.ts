import { type Dispatch, type SetStateAction, useEffect, useState } from "react"

function resolveInitialValue<T>(initialValue: T | (() => T)): T {
  return typeof initialValue === "function"
    ? (initialValue as () => T)()
    : initialValue
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T | (() => T),
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const jsonValue = localStorage.getItem(key)
      if (jsonValue == null) {
        return resolveInitialValue(initialValue)
      }
      return JSON.parse(jsonValue) as T
    } catch {
      return resolveInitialValue(initialValue)
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Ignore storage quota errors so in-memory state stays usable
    }
  }, [value, key])

  return [value, setValue]
}
