export async function ensureStarterPet(feature: 'bank' | 'outfit' | 'garden', signal?: AbortSignal) {
  const response = await fetch('/api/shop/starter-pet', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({feature}),
    signal,
  })
  const data = await response.json()
  if (!response.ok) throw Error(data.error ?? 'Chưa đón được bé Dứa. Bạn thử lại nhé.')
  return data
}
