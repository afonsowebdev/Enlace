"use client";

import Link from "next/link";

/**
 * Barra por cima do cartão: escolher o formato, imprimir ou guardar em PDF
 * (pela janela de impressão do browser, "Guardar como PDF"). Não sai na impressão.
 */
export function PrintToolbar({ sheet }: { sheet: "a6" | "a4" }) {
  const tab = (active: boolean) =>
    `rounded-full px-4 py-2 text-sm font-medium transition-colors ${active ? "bg-cartao text-sobre-cartao" : "border border-nevoa hover:border-vinho hover:text-vinho"}`;
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 print:hidden">
      <Link href="/painel/galeria" className="mr-auto text-sm font-medium text-vinho underline underline-offset-4">
        Voltar à galeria
      </Link>
      <Link href="/cartao-memorias" className={tab(sheet === "a6")} replace>
        1 cartão (A6)
      </Link>
      <Link href="/cartao-memorias?folha=a4" className={tab(sheet === "a4")} replace>
        4 por folha A4
      </Link>
      <span className="ml-auto flex gap-2">
        <button type="button" onClick={() => window.print()} className={tab(false)} title="Na janela que abre, escolhe «Guardar como PDF»">
          Descarregar PDF
        </button>
        <button type="button" onClick={() => window.print()} className="rounded-full bg-cartao px-6 py-2.5 text-sm font-medium text-sobre-cartao">
          Imprimir
        </button>
      </span>
    </div>
  );
}
