"use client";

import { Memories } from "./memories";
import { Section } from "./section";
import { useGuest } from "./use-guest";

/** A página aberta pelo QR das memórias: só o nome e o envio, sem o convite todo. */
export function MemoriesPage({ weddingId }: { weddingId: number }) {
  const { supabase, guest, loading, join } = useGuest(weddingId);

  return (
    <Section id="memorias" title="Memórias" intro="Partilha as fotos e vídeos que tirares. Aparecem para todos os convidados.">
      {loading ? (
        <p className="text-center text-pedra">A carregar…</p>
      ) : (
        <Memories supabase={supabase} weddingId={weddingId} guestId={guest?.id ?? null} onJoin={join} />
      )}
    </Section>
  );
}
