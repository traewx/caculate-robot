export function uuid() {
  const c = globalThis.crypto as Crypto | undefined
  if (c && "randomUUID" in c && typeof (c as any).randomUUID === "function") return (c as any).randomUUID() as string

  if (c && typeof c.getRandomValues === "function") {
    const bytes = new Uint8Array(16)
    c.getRandomValues(bytes)
    bytes[6] = (bytes[6] & 0x0f) | 0x40
    bytes[8] = (bytes[8] & 0x3f) | 0x80
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
  }

  const rnd = () => Math.floor(Math.random() * 0xffffffff)
  const a = rnd().toString(16).padStart(8, "0")
  const b = rnd().toString(16).padStart(8, "0")
  return `${a.slice(0, 8)}-${a.slice(0, 4)}-4${a.slice(5, 8)}-a${b.slice(1, 4)}-${b.slice(4, 8)}${a.slice(4, 8)}`
}

