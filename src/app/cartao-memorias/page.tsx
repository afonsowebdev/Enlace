import type { Metadata } from "next";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { MemoriesCard } from "@/components/painel/memories-card";
import { PrintToolbar } from "@/components/painel/print-toolbar";
import { requireHostWedding } from "@/lib/host";

export const metadata: Metadata = { title: "Cartão das memórias" };
export const dynamic = "force-dynamic";

/** Endereço do site tal como os noivos o abriram (domínio publicado, ou o computador em testes). */
async function siteOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const local = /^(localhost|127\.|192\.168\.|10\.)/.test(host);
  const proto = h.get("x-forwarded-proto")?.split(",")[0] ?? (local ? "http" : "https");
  return `${proto}://${host}`;
}

/** "12 · 06 · 2027", no fuso do casamento. */
function cardDate(startsAt: string, timeZone: string) {
  const parts = new Intl.DateTimeFormat("pt-PT", { day: "2-digit", month: "2-digit", year: "numeric", timeZone }).formatToParts(new Date(startsAt));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("day")} · ${get("month")} · ${get("year")}`;
}

/**
 * Cartão de mesa do QR das memórias, para os noivos imprimirem (só eles abrem
 * esta página). Fora de /painel para sair sem o menu do painel.
 */
export default async function CartaoMemorias({ searchParams }: { searchParams: Promise<{ folha?: string }> }) {
  const { wedding: w } = await requireHostWedding();
  const sheet = (await searchParams).folha === "a4" ? "a4" : "a6";

  const link = `${await siteOrigin()}/memorias`;
  const qrSvg = await QRCode.toString(link, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#3b1a1f", light: "#00000000" },
  });

  const card = (
    <MemoriesCard
      partnerOneName={w.partner_one_name}
      partnerTwoName={w.partner_two_name}
      date={cardDate(w.starts_at, w.time_zone)}
      qrSvg={qrSvg}
      link={link}
    />
  );

  return (
    <main className="min-h-dvh bg-linho px-5 py-8 print:bg-transparent print:p-0">
      <style>{`@page { size: ${sheet === "a4" ? "A4" : "A6"}; margin: 0; }`}</style>
      <div className="mx-auto max-w-[230mm] print:max-w-none">
        <PrintToolbar sheet={sheet} />
        <p className="mt-4 text-center text-sm text-pedra print:hidden">
          {sheet === "a4"
            ? "Quatro cartões numa folha A4: imprime e corta pelas linhas tracejadas."
            : "Um cartão A6 (um quarto de uma folha A4). Na impressão, escolhe o tamanho A6 ou \"ajustar à página\"."}{" "}
          Para descarregar, carrega em &quot;Descarregar PDF&quot; e escolhe &quot;Guardar como PDF&quot; no destino.
        </p>

        {sheet === "a4" ? (
          <div className="mx-auto mt-8 grid w-[210mm] grid-cols-2 shadow-[0_30px_60px_-30px_rgba(70,40,20,0.45)] print:mt-0 print:shadow-none">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex h-[148.5mm] items-center justify-center outline-[0.2mm] -outline-offset-[0.1mm] outline-[#d8c7ad] outline-dashed">
                {card}
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 flex justify-center print:mt-0">
            <div className="shadow-[0_30px_60px_-30px_rgba(70,40,20,0.45)] print:shadow-none">{card}</div>
          </div>
        )}
      </div>
    </main>
  );
}
