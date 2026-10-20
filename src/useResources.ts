/* oxlint-disable react/set-state-in-effect -- Reset remote state when changing resource filters. */
import {useEffect, useState} from 'react'
import type {ResourceList} from './resourceModel'
export default function useResources(admin: boolean, reload: number, search: string, category: string, page: number) {
  const [data, setData] = useState<ResourceList | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true); setError('')
    void (async () => {
      try {
        const params = new URLSearchParams({search, category, page: String(page)})
        const response = await fetch(`${admin ? '/api/admin/resources' : '/api/resources'}?${params}`, {cache:'no-store', signal:controller.signal})
        if (!response.ok) throw new Error('Chưa tải được tài nguyên. Vui lòng thử lại hoặc kiểm tra phiên đăng nhập.')
        const result = await response.json() as ResourceList
        if (!controller.signal.aborted) setData(result)
      } catch (failure) { if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Chưa tải được tài nguyên.') }
      finally { if (!controller.signal.aborted) setLoading(false) }
    })()
    return () => controller.abort()
  }, [admin, reload, search, category, page])
  return {data, loading, error}
}
