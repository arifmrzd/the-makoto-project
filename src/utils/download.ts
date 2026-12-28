export function downloadText(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  // Some browsers start reading the blob only after this task has ended.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
