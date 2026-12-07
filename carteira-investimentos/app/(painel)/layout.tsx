import SidebarCarteira from "@/components/SidebarCarteira";

export default function PainelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-900">
      <SidebarCarteira />
      <main className="flex-1 min-w-0 w-full px-4 py-5 sm:px-6 sm:py-8 overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}
