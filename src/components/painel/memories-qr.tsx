"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

// Cores fixas (tinta sobre papel), mesmo no tema escuro: o QR é para imprimir
// e os leitores precisam de código escuro sobre fundo claro.
const COLORS = { dark: "#3b1a1f", light: "#f8f1e4" };

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * QR das memórias: leva os convidados direto à página /memorias, onde só
 * escrevem o nome e enviam fotos e vídeos, sem responderem outra vez ao convite.
 */
export function MemoriesQr({ coupleNames }: { coupleNames: string }) {
  const [link, setLink] = useState<string | null>(null);
  const [png, setPng] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const url = `${window.location.origin}/memorias`;
    setLink(url);
    QRCode.toDataURL(url, { width: 1024, margin: 2, errorCorrectionLevel: "M", color: COLORS }).then(setPng);
  }, []);

  async function copy() {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  /** Abre um cartão de mesa simples (A6) pronto a imprimir. */
  function printCard() {
    if (!png || !link) return;
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><title>QR das memórias</title>
<style>
  @page { size: A6; margin: 10mm; }
  body { margin: 0; font-family: Georgia, serif; color: ${COLORS.dark}; background: ${COLORS.light}; text-align: center; }
  .card { padding: 8mm 4mm; }
  h1 { font-size: 22pt; font-weight: normal; margin: 0 0 2mm; }
  p { font-size: 11pt; margin: 0 0 5mm; }
  img { width: 70mm; height: 70mm; }
  small { display: block; margin-top: 3mm; font: 8pt sans-serif; word-break: break-all; }
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style></head><body><div class="card">
  <h1>${escapeHtml(coupleNames)}</h1>
  <p>Partilha connosco as fotos e vídeos que tirares hoje.</p>
  <img src="${png}" alt="">
  <small>${escapeHtml(link)}</small>
</div><script>document.querySelector("img").onload = () => print();</script></body></html>`);
    win.document.close();
  }

  return (
    <section aria-labelledby="qr-titulo" className="mt-8 flex flex-col gap-6 rounded-2xl bg-linho p-6 sm:flex-row sm:items-center">
      <div className="mx-auto size-44 shrink-0 overflow-hidden rounded-lg sm:mx-0" style={{ background: COLORS.light }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {png && <img src={png} alt="QR-Code para enviar memórias" className="size-full" />}
      </div>
      <div className="min-w-0">
        <h2 id="qr-titulo" className="font-display text-2xl">
          QR das memórias
        </h2>
        <p className="mt-1 text-sm text-pedra">
          Imprimam e ponham nas mesas. Quem o ler escreve só o nome e envia fotos e vídeos, sem precisar de responder outra vez ao convite.
        </p>
        {link && <p className="mt-2 text-sm break-all">{link}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={printCard}
            disabled={!png}
            className="rounded-full bg-cartao px-5 py-2.5 text-sm font-medium text-sobre-cartao disabled:opacity-60"
          >
            Imprimir cartão
          </button>
          {png && (
            <a
              href={png}
              download="qr-memorias.png"
              className="rounded-full border border-nevoa px-5 py-2.5 text-sm font-medium hover:border-vinho hover:text-vinho"
            >
              Descarregar QR (PNG)
            </a>
          )}
          <button
            type="button"
            onClick={copy}
            disabled={!link}
            className="rounded-full border border-nevoa px-5 py-2.5 text-sm font-medium hover:border-vinho hover:text-vinho"
          >
            {copied ? "Link copiado" : "Copiar link"}
          </button>
        </div>
      </div>
    </section>
  );
}
