export function waLink(text: string) {
  return `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP}?text=${encodeURIComponent(text)}`;
}
