import React from 'react'

interface OptimisticState<T> {
  data: T
  isPending: boolean
  error: Error | null
}

type OptimisticAction<T> =
  | { type: 'start' }
  | { type: 'success'; data: T }
  | { type: 'error'; error: Error }

export function createOptimisticReducer<T>() {
  return (state: OptimisticState<T>, action: OptimisticAction<T>): OptimisticState<T> => {
    switch (action.type) {
      case 'start':
        return { ...state, isPending: true, error: null }
      case 'success':
        return { data: action.data, isPending: false, error: null }
      case 'error':
        return { ...state, isPending: false, error: action.error }
    }
  }
}

export function useOptimisticReducer<T>(initialData: T) {
  const reducer = createOptimisticReducer<T>()
  const [state, dispatch] = React.useReducer(reducer, {
    data: initialData,
    isPending: false,
    error: null,
  })

  const mutate = React.useCallback(async (mutation: () => Promise<T>, optimisticData?: T) => {
    if (optimisticData !== undefined) {
      dispatch({ type: 'start' })
      // @ts-ignore - optimistic update
      dispatch({ type: 'success', data: optimisticData })
    } else {
      dispatch({ type: 'start' })
    }

    try {
      const result = await mutation()
      dispatch({ type: 'success', data: result })
      return result
    } catch (err) {
      // Rollback on error
      if (optimisticData !== undefined) {
        dispatch({ type: 'success', data: initialData })
      }
      const error = err instanceof Error ? err : new Error('Mutation failed')
      dispatch({ type: 'error', error })
      throw error
    }
  }, [initialData])

  return { state, dispatch, mutate }
}
