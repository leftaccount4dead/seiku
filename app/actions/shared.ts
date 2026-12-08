export type ActionState = { ok: boolean; message: string } | null

export function str(formData: FormData, key: string, max = 300) {
  return String(formData.get(key) ?? '').trim().slice(0, max)
}
