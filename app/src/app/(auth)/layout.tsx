// Layout khusus halaman autentikasi (login, daftar, lupa kata sandi).
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-latar flex flex-col justify-center items-center p-4 sm:p-6 text-tinta">
      <div className="w-full max-w-[420px] bg-white rounded-2xl shadow-sm border border-garis overflow-hidden">
        {children}
      </div>
    </div>
  );
}

