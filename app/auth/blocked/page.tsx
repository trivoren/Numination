import type { Metadata } from "next";
import Link from "next/link";
import { ShieldX } from "lucide-react";
import { urls } from "../../shared/lib/urls";

export const metadata: Metadata = {
  title: "Cuenta no habilitada · Numination",
  description:
    "Numination requiere que sus usuarios tengan al menos 14 años.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AccountBlockedPage() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-[#f7f9fc] px-5 py-10">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-9 text-center shadow-xl">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-50 text-red-600">
          <ShieldX size={25} aria-hidden="true" />
        </div>
        <h1 className="mt-6 text-2xl font-bold text-slate-900">
          Cuenta no habilitada
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">
          Numination requiere que sus usuarios tengan al menos 14 años. La cuenta
          se ha bloqueado según la declaración realizada.
        </p>
        <Link
          href={urls.landing}
          className="mt-7 inline-flex h-10 items-center justify-center rounded-xl bg-[#192944] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#263b5c]"
        >
          Volver al inicio
        </Link>
      </section>
    </main>
  );
}