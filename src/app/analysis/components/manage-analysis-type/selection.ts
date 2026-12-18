import { Dispatch, SetStateAction } from 'react'
import { FieldView } from '@/lib/types/Field'

/** Row-click handler that toggles a field id in a selection list. */
export const toggleSelection = (setKeys: Dispatch<SetStateAction<number[]>>) =>
  (data: Partial<FieldView>) => ({
    onClick: () => {
      const id = data.fieldId!
      setKeys((old) => old.includes(id) ? old.filter((key) => key !== id) : [...old, id])
    }
  })
