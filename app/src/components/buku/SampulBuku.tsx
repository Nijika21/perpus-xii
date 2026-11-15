import type { Buku } from '@/types/database';

// Warna kain sampul buku perpustakaan; dipilih dari id kategori agar satu kategori satu warna.
const KAIN = ['#6E2F2B', '#2F4058', '#34503F', '#8A6A2C', '#4B4E52', '#5C3D2E'];

type Props = Pick<Buku, 'judul' | 'penulis' | 'cover' | 'id_kategori' | 'nama_kategori'> & {
  className?: string;
};

/** Cover buku; tanpa cover tampil sampul kain dengan label punggung (kategori / pengarang / judul). */
export function SampulBuku({ judul, penulis, cover, id_kategori, nama_kategori, className = '' }: Props) {
  if (cover) {
    return <img src={cover} alt={`Sampul ${judul}`} className={`aspect-[2/3] w-full rounded-lg object-cover ${className}`} />;
  }

  const pengarang = penulis.trim().split(/\s+/).pop() ?? '';
  const label = [
    (nama_kategori ?? 'Umum').slice(0, 3).toUpperCase(),
    pengarang.slice(0, 3).toUpperCase(),
    judul.trim().charAt(0).toLowerCase(),
  ];

  return (
    <div
      role="img"
      aria-label={`Sampul ${judul}`}
      className={`relative flex aspect-[2/3] w-full flex-col overflow-hidden rounded-[4px_8px_8px_4px] p-4 pl-5 text-white ${className}`}
      style={{ backgroundColor: KAIN[id_kategori % KAIN.length] }}
    >
      <span className="absolute inset-y-0 left-2 w-px bg-black/25" />
      <span className="h-1 border-y border-white/30" />
      <span className="mt-3 line-clamp-4 text-sm leading-tight font-bold tracking-tight">{judul}</span>
      <span className="mt-1 line-clamp-2 text-[11px] leading-snug opacity-80">{penulis}</span>
      <span className="mt-auto self-start rounded bg-white px-1.5 py-1 text-center font-mono text-[10px] leading-tight font-semibold text-tinta">
        {label.map((baris) => (
          <span key={baris} className="block">{baris}</span>
        ))}
      </span>
    </div>
  );
}
