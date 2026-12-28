import { asset, GALLERY } from '@/lib/config';

const placeholders = [
  'from-beige-200 via-cream-100 to-beige-300',
  'from-wine-100 via-beige-100 to-beige-200',
  'from-beige-300 via-beige-100 to-cream-100',
  'from-cream-100 via-beige-200 to-wine-100',
];

export function Gallery() {
  return (
    <div className={GALLERY.length === 1 ? 'mx-auto max-w-3xl' : 'grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3'}>
      {GALLERY.map((item, i) => (
        <figure
          key={i}
          className={`group relative overflow-hidden rounded-2xl shadow-soft ${
            // com número ímpar de fotos, a primeira ocupa a linha toda no celular
            GALLERY.length === 1
              ? 'aspect-[16/10]'
              : GALLERY.length % 2 && i === 0
                ? 'col-span-2 aspect-[4/3] lg:col-span-1 lg:aspect-[4/5]'
                : 'aspect-[4/5]'
          }`}
        >
          {item.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={asset(item.src)}
              alt={item.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
          ) : (
            <div
              className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${placeholders[i % placeholders.length]}`}
            >
              <svg viewBox="0 0 120 40" className="w-1/2 text-wine-700/25" fill="none" aria-hidden="true">
                <path d="M4 30C30 4 80 2 116 22" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                <path d="M30 34c12-6 34-8 52-2" stroke="#B8955A" strokeOpacity=".5" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
          )}
          <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-wine-900/60 to-transparent px-4 pb-3 pt-10 font-serif text-lg italic text-cream-50 opacity-90 transition sm:opacity-0 sm:group-hover:opacity-100">
            {item.title}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
