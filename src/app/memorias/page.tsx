import type { Metadata } from "next";
import Link from "next/link";
import { Backdrop } from "@/components/backdrop";
import { MemoriesPage } from "@/components/memories-page";
import { NoticePage } from "@/components/notice-page";
import { Ornament } from "@/components/ornament";
import { buttonLink } from "@/components/ui";
import { loadInvitation } from "@/lib/invitation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Memórias" };

/** Aberta pelo QR das memórias, impresso pelos noivos para o dia do casamento. */
export default async function Memorias() {
  const result = await loadInvitation();

  if (result.status === "no-config") {
    return (
      <NoticePage title="Falta ligar ao Supabase">
        <p>Abre a página inicial para ver as instruções de configuração.</p>
      </NoticePage>
    );
  }
  if (result.status === "error") {
    return (
      <NoticePage title="Não foi possível abrir as memórias">
        <p>A ligação à base de dados falhou. Tenta novamente daqui a pouco.</p>
      </NoticePage>
    );
  }
  if (result.status === "empty") {
    return (
      <NoticePage title="O convite está a ser preparado">
        <p>Os noivos ainda estão a preparar o convite. Volta a abrir este link daqui a uns dias.</p>
      </NoticePage>
    );
  }

  const w = result.data.wedding;
  return (
    <>
      <Backdrop />
      <main className="relative mx-auto w-full max-w-6xl overflow-x-clip px-5 pt-14 sm:px-8">
        <header className="text-center">
          <p className="font-display text-[clamp(2rem,7vw,3.2rem)] leading-tight">
            {w.partner_one_name} <span className="brilho inline-block">&amp;</span> {w.partner_two_name}
          </p>
          <Ornament className="mx-auto mt-4 text-dourado" />
        </header>

        <MemoriesPage weddingId={w.id} />

        <footer className="pb-20 text-center text-sm">
          <Link href="/" className={buttonLink}>
            Ver o convite
          </Link>
        </footer>
      </main>
    </>
  );
}
