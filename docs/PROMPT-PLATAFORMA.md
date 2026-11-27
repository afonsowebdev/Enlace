# Prompt — Plataforma de convites de casamento (multi-casal)

> Copia tudo a partir de "PROMPT" e cola no assistente de IA (Claude Code, Cursor, etc.) dentro do teu projeto.
> Substitui o que está entre `[RETOS]` antes de enviar. As partes marcadas como *(decide)* são escolhas de negócio tuas.

---

## PROMPT

És um engenheiro full-stack sénior. Vais transformar o meu projeto atual — um convite de casamento para **um único casal** — numa **plataforma** onde qualquer casal cria, personaliza, publica e gere o seu próprio convite. Trabalha em fases pequenas, com testes, e para no fim de cada fase para eu rever.

### 1. Contexto do projeto atual

- **Nome da plataforma:** `[NOME DA PLATAFORMA]` (domínio: `[dominio.pt]`)
- **Stack:** Next.js 15 (App Router, `src/`), TypeScript, Tailwind CSS 4, Supabase (PostgreSQL + Auth + Storage), Motion, Leaflet/OpenStreetMap, deploy na Vercel.
- **Língua e moeda:** português de Portugal (pt-PT), euros. Dinheiro sempre em cêntimos; datas em `timestamptz` com fuso horário.
- **O que já existe** (lê antes de mudar qualquer coisa): `CLAUDE.md`, `GLOSSARY.md`, `docs/PLANO.md`, `docs/DESIGN.md`, `docs/adr/` e `supabase/migrations/`.
  - Tabelas: `weddings` (com `slug`), `wedding_hosts`, `guests`, `gifts`, `gift_reservations` (reserva única por artigo), `gift_contributions` (presentes em dinheiro, IBAN/MB WAY), `wedding_payment_details`, `memories`, `story_moments`.
  - Todas as tabelas já têm `wedding_id` e RLS por casamento. A função `create_wedding` cria o casamento e torna o utilizador anfitrião.
  - Convidados entram com sessão anónima do Supabase; os noivos com email e palavra-passe.
  - Painel dos noivos em `/painel` (casamento, história, presentes, convidados, galeria). Convite público em `/`.
  - Testes de base de dados com Vitest + PGlite em `tests/db/` (simulador do Supabase em `tests/db/supabase-stub.ts`).

**Regras que não podes quebrar:**
1. Toda a alteração à base de dados é uma **nova migração** (nunca editar migrações já aplicadas), com RLS e testes em `tests/db/`.
2. As regras de negócio críticas vivem na base de dados (RLS, constraints, funções), não só no código.
3. Usa exatamente os termos do `GLOSSARY.md`; acrescenta os novos termos (Cliente, Plano, Modelo, etc.) quando os definirmos.
4. `npm test`, `npx tsc --noEmit`, `npm run lint` e `npm run build` têm de passar no fim de cada fase.
5. Nunca coloques chaves secretas no código nem no repositório.

### 2. Objetivo

Um casal (o **cliente**) entra no site da plataforma, cria conta, escolhe um **modelo** de convite, preenche os dados, pré-visualiza, publica e partilha um link próprio (ex.: `[dominio.pt]/ana-e-rui`). Depois gere respostas, presentes, contribuições e memórias no seu painel. Eu (o **administrador** da plataforma) vejo e giro todos os clientes, planos e pagamentos.

### 3. Perfis e permissões

| Perfil | Pode |
|---|---|
| **Visitante** | Ver a página inicial da plataforma, os modelos e os preços; abrir convites publicados |
| **Cliente (noivos)** | Criar conta; criar e gerir os seus casamentos; convidar o/a parceiro/a como co-anfitrião; publicar/despublicar; ver só os seus dados |
| **Convidado** | Abrir um convite publicado, responder, reservar/contribuir, enviar memórias (sessão anónima, como hoje) |
| **Administrador** | Ver todos os casamentos e clientes, mudar planos, suspender convites, ver métricas e pagamentos; nunca vê IBAN/MB WAY em claro sem necessidade |

O papel de administrador guarda-se numa tabela própria (ex.: `platform_admins`) e é verificado em funções `security definer` num schema privado — **nunca** num campo que o próprio utilizador possa alterar.

### 4. Funcionalidades

#### 4.1 Site público da plataforma
- Página inicial com proposta de valor, exemplos de convites, como funciona (3 passos), preços e perguntas frequentes.
- Galeria de **modelos** com pré-visualização ao vivo (dados de exemplo).
- Páginas legais: Termos, Privacidade (RGPD), Cookies.

#### 4.2 Conta do cliente
- Registo e entrada com email e palavra-passe (e, opcionalmente, Google) *(decide)*.
- Recuperar palavra-passe; apagar conta e exportar dados (RGPD).
- Um cliente pode ter mais do que um casamento (ex.: organizadores de eventos) *(decide)*.

#### 4.3 Assistente de criação (onboarding)
Passos curtos, com progresso guardado a cada passo:
1. Nomes dos noivos → gera o link (`slug`) único, editável, com verificação de disponibilidade em tempo real.
2. Data, hora e local da cerimónia (+ receção opcional), com mapa automático.
3. Escolha do modelo e da paleta de cores.
4. Foto de capa e mensagem.
5. Pré-visualização → **Publicar**.

#### 4.4 Modelos e personalização
- Cada **modelo** define: tipografia, paleta, estilo das fotos, ornamentos e animações. O design atual ("vinho e creme") passa a ser o primeiro modelo.
- Guarda o modelo e as personalizações em `weddings` (ex.: `template_id`, `theme` em `jsonb` com cores e fontes validadas por `check` ou por esquema Zod).
- O cliente pode mudar de modelo a qualquer momento sem perder dados.
- Secções ligáveis/desligáveis: história, presentes, memórias, música, contagem decrescente.
- Modo claro e escuro corretos em todos os modelos (testar os dois).

#### 4.5 Convite público
- Rota `/[slug]` (e as atuais `/` passam a ser a página da plataforma).
- Só aparece se o casamento estiver **publicado** (`published_at` não nulo) e não suspenso; caso contrário, 404 amigável.
- Opcional: convite protegido por **código** ou **link por convidado** *(decide)*.
- Metadados para partilha (Open Graph): título "Ana & Rui", data e foto de capa — importante para o WhatsApp.
- Opcional: domínio próprio do cliente (ex.: `anaerui.pt`) via domínios da Vercel *(decide, plano superior)*.

#### 4.6 Painel do cliente
O painel atual (`/painel`), mas por casamento: `/painel/[weddingId]/...`, com seletor quando o cliente tiver vários.
- Resumo, Casamento, Modelo e cores, História, Presentes, Convidados (com exportação CSV), Galeria (download .zip).
- **Co-anfitrião:** convidar o/a parceiro/a por email para gerir o mesmo casamento (tabela de convites com token e validade).
- Lista de convidados prévia opcional (importar CSV) e envio do link por WhatsApp/email com mensagem pronta.
- Notificações por email quando alguém responde ou contribui *(decide)*.

#### 4.7 Planos e pagamentos *(decide)*
- Exemplo: **Grátis** (1 convite, marca de água da plataforma, 200 MB de memórias, sem música), **Essencial** (sem marca de água, 5 GB, música, todos os modelos), **Premium** (domínio próprio, 20 GB, vários casamentos).
- Pagamento único por casamento (mais comum em casamentos) ou subscrição.
- Fornecedor: Stripe (cartão, MB WAY e Multibanco na UE) ou easypay/SIBS. Confirmação **por webhook** no servidor (Route Handler) com verificação de assinatura; o estado do plano só muda no servidor.
- Limites aplicados **na base de dados** (ex.: função que verifica a quota antes de inserir em `memories`), não só na interface.
- Nota: as contribuições dos convidados continuam a ser pagas fora da plataforma (IBAN/MB WAY dos noivos) — a plataforma não toca nesse dinheiro (ADR 0005).

#### 4.8 Painel do administrador
- `/admin`: lista de clientes e casamentos (pesquisa, filtros), estado (rascunho, publicado, suspenso), plano, espaço usado.
- Ações: mudar plano, suspender/reativar convite, ver registo de ações (auditoria).
- Métricas: casamentos criados por mês, publicados, conversão grátis → pago, receita.

### 5. Modelo de dados (a propor em migração)

Acrescenta, no mínimo:
- `profiles` (dados do cliente ligados a `auth.users`), `platform_admins`.
- `templates` (id, nome, pré-visualização, ativo, plano mínimo).
- Em `weddings`: `owner_id`, `template_id`, `theme jsonb`, `published_at`, `suspended_at`, `plan`, `storage_quota_bytes`, `custom_domain`, `sections jsonb`.
- `host_invitations` (email, token com hash, validade, aceite em).
- `orders` / `payments` (fornecedor, id externo, valor em cêntimos, estado, casamento).
- `audit_log` para ações de administração.
- Políticas RLS: o convite público só lê casamentos publicados e não suspensos; o cliente só vê os casamentos onde é anfitrião; o administrador vê tudo através de funções privadas.
- Índices nas colunas usadas pelo RLS e pelas pesquisas (`slug`, `owner_id`, `published_at`).
- `slug` com lista de palavras reservadas (`admin`, `painel`, `entrar`, `api`, `precos`, `modelos`…).

### 6. Segurança, privacidade e qualidade

- RGPD: consentimento de cookies, política de privacidade, exportar e apagar dados do cliente e dos seus convidados.
- CAPTCHA (Cloudflare Turnstile) no registo de clientes e no registo anónimo de convidados; limites de pedidos nas rotas sensíveis.
- Ficheiros: tipos e tamanhos validados no bucket e na interface; memórias privadas com URLs assinados.
- Acessibilidade AA, telemóvel primeiro, imagens otimizadas, Lighthouse ≥ 90.
- Testes: base de dados (RLS de todos os perfis, incluindo tentativas de ler dados de outro casamento), funções de conversão, e fluxos principais no browser (criar conta → criar convite → publicar → convidado responde).
- Observabilidade: registo de erros (ex.: Sentry) e logs dos webhooks.

### 7. Fases de entrega

Para cada fase: plano curto → migração + testes → código → verificação → resumo do que mudou e do que falta.

1. **Base multi-casal:** `profiles`, `owner_id`, `published_at`, rota `/[slug]`, página inicial da plataforma, palavras reservadas, testes de isolamento.
2. **Assistente de criação** e publicação, com pré-visualização.
3. **Modelos e temas:** extrair o design atual para o primeiro modelo; seletor de modelo e cores.
4. **Co-anfitrião** e partilha (WhatsApp/email, Open Graph).
5. **Planos, limites e pagamentos** com webhook.
6. **Painel do administrador** e auditoria.
7. **RGPD, CAPTCHA, desempenho** e revisão de segurança final.
8. **Lançamento:** domínio, emails transacionais (Resend ou SMTP do Supabase), monitorização.

### 8. Como quero que trabalhes

- Antes de cada fase, faz-me as perguntas de negócio que faltam (preços, limites, fornecedores), com uma recomendação para cada uma.
- Regista as decisões difíceis de reverter em `docs/adr/` e os termos novos no `GLOSSARY.md`.
- Mostra capturas de ecrã em telemóvel e computador, em modo claro e escuro, quando houver interface nova.
- Explica as decisões técnicas de forma simples: estou a aprender back-end e quero perceber o porquê.

---

## Decisões que deves tomar antes de começar

1. **Modelo de negócio:** pagamento único por casamento ou subscrição? Haverá plano grátis?
2. **Preços e limites** de cada plano (espaço para memórias, modelos, domínio próprio).
3. **Fornecedor de pagamentos:** Stripe (mais simples, inclui MB WAY e Multibanco) ou easypay/SIBS (mais português).
4. **Privacidade dos convites:** link aberto, código do convite ou link por convidado?
5. **Vários casamentos por conta** (para organizadores de eventos) ou só um?
6. **Licença da letra Lamoric Rowen** para uso comercial numa plataforma (diferente de uso num site pessoal).
