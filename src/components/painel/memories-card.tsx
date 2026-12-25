import { Bloom, Sprig } from "@/components/backdrop";
import { Ornament } from "@/components/ornament";

// Cantos dourados da moldura do QR, um pouco por fora dela.
const CORNERS = [
  "-top-[1.2mm] -left-[1.2mm] border-t-[0.5mm] border-l-[0.5mm]",
  "-top-[1.2mm] -right-[1.2mm] border-t-[0.5mm] border-r-[0.5mm]",
  "-bottom-[1.2mm] -left-[1.2mm] border-b-[0.5mm] border-l-[0.5mm]",
  "-bottom-[1.2mm] -right-[1.2mm] border-b-[0.5mm] border-r-[0.5mm]",
];

type MemoriesCardProps = {
  partnerOneName: string;
  partnerTwoName: string;
  /** "12 · 06 · 2027" */
  date: string;
  /** QR em SVG, gerado no servidor a partir do link das memórias. */
  qrSvg: string;
  link: string;
};

/**
 * O cartão de mesa do QR das memórias (A6, 105 × 148 mm), com o papel, os
 * filetes dourados e os raminhos do cartão-convite. Medidas em mm para a
 * impressão sair igual em qualquer impressora.
 */
export function MemoriesCard({ partnerOneName, partnerTwoName, date, qrSvg, link }: MemoriesCardProps) {
  return (
    <article
      className="papel-claro relative flex h-[148mm] w-[105mm] shrink-0 flex-col items-center overflow-hidden px-[11mm] pt-[11mm] pb-[9mm] text-center text-sobre-convite [print-color-adjust:exact]"
      style={{ background: "linear-gradient(160deg, var(--convite-luz), var(--convite) 55%, var(--convite-luz))" }}
    >
      {/* filete dourado duplo */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-[4mm] rounded-[3mm] border-[0.3mm] border-dourado/70" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-[5.6mm] rounded-[2.2mm] border-[0.2mm] border-dourado/30" />
      <span aria-hidden="true" className="grao pointer-events-none absolute inset-0" />

      {/* raminhos e rosas nos cantos */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-[7mm] -left-[7mm] w-[34mm] text-vinho opacity-30">
        <Sprig variant={1} flip blossomColor="var(--dourado)" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -right-[7mm] -bottom-[7mm] w-[34mm] rotate-180 text-vinho opacity-30">
        <Sprig variant={1} flip blossomColor="var(--dourado)" />
      </div>
      <Bloom className="pointer-events-none absolute top-[2mm] right-[2mm] w-[14mm]" rotate={20} />
      <Bloom className="pointer-events-none absolute top-[11mm] right-[13mm] w-[6mm]" rotate={-30} bud />
      <Bloom className="pointer-events-none absolute bottom-[2mm] left-[2mm] w-[12mm]" rotate={-10} />

      <p className="relative text-[6.5pt] font-medium tracking-[0.42em] text-dourado uppercase">Memórias do nosso dia</p>

      <h1 className="relative mt-[4mm] font-display text-[21pt] leading-[1.08] text-vinho">
        <span className="block">{partnerOneName}</span>
        <span className="block">
          <span className="text-dourado">&amp;</span> {partnerTwoName}
        </span>
      </h1>

      <Ornament className="relative mt-[3mm] scale-75 text-dourado" />

      <p className="relative mt-[2mm] max-w-[68mm] text-[8.5pt] leading-snug text-balance">
        Partilha connosco as fotos e vídeos que tirares hoje.
      </p>

      {/* QR numa moldura com cantos dourados */}
      <div className="relative mt-[5mm] rounded-[2mm] border-[0.25mm] border-dourado/60 bg-[#fdf9f1] p-[3mm]">
        {CORNERS.map((pos) => (
          <span key={pos} aria-hidden="true" className={`absolute size-[4mm] border-dourado ${pos}`} />
        ))}
        <div
          role="img"
          aria-label="QR-Code para enviar memórias"
          className="size-[48mm] [&>svg]:size-full"
          dangerouslySetInnerHTML={{ __html: qrSvg }}
        />
      </div>

      <ol className="relative mt-[5mm] flex items-center gap-[2mm] text-[6.5pt] text-sobre-convite/75">
        {["Aponta a câmara", "Escreve o teu nome", "Envia"].map((step, i) => (
          <li key={step} className="flex items-center gap-[1.2mm]">
            {i > 0 && <span aria-hidden="true" className="mr-[0.8mm] text-dourado">·</span>}
            <span className="font-medium text-dourado">{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>

      <div className="relative mt-auto">
        <p className="font-display text-[10pt] tracking-[0.2em] text-dourado">{date}</p>
        <p className="mt-[1mm] text-[5.5pt] break-all text-sobre-convite/50">{link}</p>
      </div>
    </article>
  );
}
