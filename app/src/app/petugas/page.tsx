import { redirect } from 'next/navigation';

// Mengarahkan rute dasar /petugas langsung ke halaman dashboard petugas.
export default function PetugasIndexPage() {
  redirect('/petugas/dashboard');
}

