import Link from "next/link";
export default function ProductCard({ slug, title, image, price }: { slug: string; title: string; image?: string; price: number }) {
  return (
    <Link href={`/products/${slug}`} className="block">
      {image && <img src={image} alt={title} loading="lazy" className="aspect-square w-full rounded-lg object-cover" />}
      <h3 className="mt-2 line-clamp-2 text-sm">{title}</h3>
      <p className="font-bold text-brand">৳{price.toLocaleString("en-BD")}</p>
    </Link>
  );
}
