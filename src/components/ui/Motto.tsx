/** Breaks between sentences first, so a motto of short sentences reads like a verse. */
export function Motto({ text }: { text: string }) {
  return text.split(/(?<=[.!?])\s+/).map((sentence, index) => (
    <span key={index}>
      <span className="inline-block">{sentence}</span>{' '}
    </span>
  ))
}
