import type { SignDesign } from '@/types'

export async function signQuote(design: SignDesign, signal?: AbortSignal): Promise<number> {
  const response = await fetch('/api/sign/quote', {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ design })
  })
  if (!response.ok) throw new Error('Sign quote unavailable')
  const { price } = await response.json()
  if (!Number.isSafeInteger(price) || price <= 0) throw new Error('Invalid sign quote')
  return price
}
