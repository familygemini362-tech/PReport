import { useCallback, useEffect, useState } from 'react'
import type { PublicReport } from '../lib/supabase'
import { fetchPublicReports } from '../lib/reportsApi'
import { errorMessage } from '../lib/errorMessage'

export function usePublicReports() {
  const [reports, setReports] = useState<PublicReport[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setReports(await fetchPublicReports())
    } catch (err) {
      setError(errorMessage(err, 'โหลดข้อมูลไม่สำเร็จ'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { reports, loading, error, refresh }
}
