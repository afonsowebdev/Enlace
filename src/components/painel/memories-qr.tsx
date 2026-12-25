"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

// Cores fixas (tinta sobre papel), mesmo no tema escuro: o QR é para imprimir
// e os leitores precisam de código escuro sobre fundo claro.
const COLORS = { dark: "#3b1a1f", light: "#f8f1e4" };

/**
 * QR das memórias: leva os convidados direto à página /memorias, onde só
 * escrevem o nome e enviam fotos e vídeos, sem responderem outra vez ao convite.
 */
export function MemoriesQr() {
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
          <a
            href="/cartao-memorias"
            target="_blank"
            className="rounded-full bg-cartao px-5 py-2.5 text-sm font-medium text-sobre-cartao"
          >
            Ver e imprimir o cartão
          </a>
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
