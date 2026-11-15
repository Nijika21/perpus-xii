export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#FAF9F7] flex flex-col justify-center items-center p-4 sm:p-6 text-[#261C15]">
      <div className="w-full max-w-[420px] bg-white rounded-2xl shadow-sm border border-[#E4DED6] overflow-hidden">
        {children}
      </div>
    </div>
  );
}

