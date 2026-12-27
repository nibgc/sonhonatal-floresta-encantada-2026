import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Heart, Loader2, TreePine } from "lucide-react";

import logo from "@/assets/sonho-de-natal-logo.png";
import forest from "@/assets/floresta-encantada.png";
import { DECISOES, ESTADOS_CIVIS, SEXOS, enviarDecisao } from "@/lib/decisao";

export const Route = createFileRoute("/decisao")({
  head: () => ({
    meta: [
      { title: "Fiz uma decisão | Um Sonho de Natal — NIB Grande Circular" },
      {
        name: "description",
        content:
          "Tomou uma decisão por Jesus assistindo a Um Sonho de Natal? Registre aqui para a NIB Grande Circular caminhar com você.",
      },
      { property: "og:title", content: "Fiz uma decisão — Um Sonho de Natal" },
      {
        property: "og:description",
        content: "Registre sua decisão e a NIB Grande Circular vai falar com você.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DecisaoPage,
});

const ROTULO_ESTADO: Record<string, string> = {
  Solteiro: "Solteiro(a)",
  Casado: "Casado(a)",
  Viúvo: "Viúvo(a)",
};

function formataTelefone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
}

const campo =
  "w-full rounded-xl border-2 border-border bg-muted/40 px-4 py-3 text-base text-foreground outline-none transition-colors focus:border-forest focus:bg-white";

function Opcao({
  name,
  value,
  label,
  checked,
  onChange,
  compacta,
}: {
  name: string;
  value: string;
  label: string;
  checked: boolean;
  onChange: (v: string) => void;
  compacta?: boolean;
}) {
  return (
    <label className="relative block cursor-pointer">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="peer absolute opacity-0"
      />
      <span
        className={`flex min-h-[50px] items-center gap-3 rounded-xl border-2 px-4 py-3 text-[15px] leading-snug transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-gold/60 ${
          compacta ? "justify-center px-2 text-center" : ""
        } ${checked ? "border-forest bg-accent font-semibold" : "border-border bg-muted/40"}`}
      >
        {!compacta && (
          <span
            className={`size-[18px] flex-none rounded-full border-2 ${
              checked ? "border-forest bg-forest shadow-[inset_0_0_0_3px_white]" : "border-muted-foreground/60 bg-white"
            }`}
          />
        )}
        {label}
      </span>
    </label>
  );
}

function DecisaoPage() {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [estadoCivil, setEstadoCivil] = useState("");
  const [sexo, setSexo] = useState("");
  const [idade, setIdade] = useState("");
  const [decisao, setDecisao] = useState("");
  const [consentimento, setConsentimento] = useState(false);
  const [site, setSite] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro("");
    const idadeN = parseInt(idade, 10);
    if (nome.trim().length < 3) return setErro("Escreva seu nome completo.");
    if (telefone.replace(/\D/g, "").length < 10) return setErro("Coloque seu telefone com DDD.");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return setErro("Confira o e-mail (ou deixe em branco).");
    if (!estadoCivil) return setErro("Escolha seu estado civil.");
    if (!sexo) return setErro("Escolha o sexo.");
    if (!(idadeN > 0 && idadeN < 121)) return setErro("Coloque sua idade.");
    if (!decisao) return setErro("Escolha qual decisão você tomou.");
    if (!consentimento) return setErro("Marque a autorização para podermos falar com você.");

    setEnviando(true);
    try {
      await enviarDecisao({
        data: { nome, telefone, email, estadoCivil, sexo, idade: idadeN, decisao, consentimento, site },
      });
      setEnviado(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErro("Não conseguimos enviar agora. Confira sua internet e tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-forest text-hero-foreground">
      <img
        src={forest}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20 h-full w-full object-cover"
        width="1792"
        height="1008"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, oklch(0.87 0.173 94 / 22%), transparent 60%), linear-gradient(180deg, oklch(0.14 0.039 153 / 55%) 0%, oklch(0.16 0.045 153 / 85%) 50%, oklch(0.14 0.04 153 / 96%) 100%)",
        }}
      />

      <div className="mx-auto w-full max-w-[560px] px-[18px] pb-12 pt-5">
        <header className="flex items-center justify-center gap-3 pb-2">
          <TreePine className="size-6 text-gold" strokeWidth={1.5} />
          <span className="church-name text-xs">
            NOVA IGREJA BATISTA
            <span className="block text-[9px] font-medium tracking-[2px] opacity-75">GRANDE CIRCULAR</span>
          </span>
        </header>

        <div className="text-center">
          <img
            src={logo}
            alt="Um Sonho de Natal — Floresta Encantada"
            width="985"
            height="658"
            className="mx-auto h-auto w-[min(76%,330px)] drop-shadow-[0_10px_20px_rgba(0,0,0,.45)]"
          />
          <span className="mt-2 inline-block rounded-full border border-gold/50 bg-gold/15 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[2px] text-gold">
            Transmissão ao vivo
          </span>
          <h1 className="mt-3 text-[clamp(32px,9vw,44px)] font-bold uppercase leading-none">
            Fiz uma <span className="text-gold">decisão</span>
          </h1>
          <p className="mx-auto mb-5 mt-3 max-w-[440px] text-[15px] leading-relaxed opacity-90">
            Você tomou uma decisão por Jesus assistindo a <b>Um Sonho de Natal</b>? Que alegria! Preencha seus
            dados para a NIB Grande Circular caminhar com você.
          </p>
        </div>

        <section className="rounded-3xl bg-white p-5 text-foreground shadow-[0_20px_50px_rgba(0,0,0,.35)] sm:p-6">
          {enviado ? (
            <div className="px-1 py-3 text-center" aria-live="polite">
              <div className="mx-auto mb-3 grid size-[72px] place-items-center rounded-full bg-accent">
                <Heart className="size-9 text-forest" />
              </div>
              <h2 className="mb-2 text-[28px] font-bold uppercase leading-tight text-forest">
                Recebemos sua decisão!
              </h2>
              <p className="mb-3 text-base leading-relaxed">
                O céu está em festa por você. Em breve alguém da NIB Grande Circular vai falar com você pelo
                WhatsApp.
              </p>
              <p className="text-[15px] italic text-muted-foreground">
                “Se alguém está em Cristo, é nova criação.” — 2 Coríntios 5:17
              </p>
            </div>
          ) : (
            <form onSubmit={enviar} noValidate>
              {erro && (
                <div role="alert" className="mb-3 rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
                  {erro}
                </div>
              )}

              <div className="mb-4">
                <label htmlFor="nome" className="mb-1.5 block text-[15px] font-bold">
                  Nome <span className="text-destructive">*</span>
                </label>
                <input id="nome" className={campo} autoComplete="name" maxLength={120} value={nome} onChange={(e) => setNome(e.target.value)} />
              </div>

              <div className="mb-4">
                <label htmlFor="telefone" className="mb-1.5 block text-[15px] font-bold">
                  Telefone com DDD (WhatsApp) <span className="text-destructive">*</span>
                </label>
                <input
                  id="telefone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="(92) 99999-9999"
                  className={campo}
                  value={telefone}
                  onChange={(e) => setTelefone(formataTelefone(e.target.value))}
                />
              </div>

              <div className="mb-4">
                <label htmlFor="email" className="mb-1.5 block text-[15px] font-bold">
                  E-mail
                </label>
                <input id="email" type="email" inputMode="email" autoComplete="email" maxLength={120} className={campo} value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>

              <fieldset className="mb-4">
                <legend className="mb-1.5 text-[15px] font-bold">
                  Estado civil <span className="text-destructive">*</span>
                </legend>
                <div className="grid grid-cols-3 gap-2 max-[360px]:grid-cols-1">
                  {ESTADOS_CIVIS.map((v) => (
                    <Opcao key={v} compacta name="estadoCivil" value={v} label={ROTULO_ESTADO[v]} checked={estadoCivil === v} onChange={setEstadoCivil} />
                  ))}
                </div>
              </fieldset>

              <fieldset className="mb-4">
                <legend className="mb-1.5 text-[15px] font-bold">
                  Sexo <span className="text-destructive">*</span>
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {SEXOS.map((v) => (
                    <Opcao key={v} compacta name="sexo" value={v} label={v} checked={sexo === v} onChange={setSexo} />
                  ))}
                </div>
              </fieldset>

              <div className="mb-4">
                <label htmlFor="idade" className="mb-1.5 block text-[15px] font-bold">
                  Idade <span className="text-destructive">*</span>
                </label>
                <input id="idade" type="number" inputMode="numeric" min={1} max={120} className={campo} value={idade} onChange={(e) => setIdade(e.target.value)} />
              </div>

              <fieldset className="mb-4">
                <legend className="mb-1.5 text-[15px] font-bold">
                  Qual decisão você tomou? <span className="text-destructive">*</span>
                </legend>
                <div className="grid gap-2">
                  {DECISOES.map((v) => (
                    <Opcao key={v} name="decisao" value={v} label={v} checked={decisao === v} onChange={setDecisao} />
                  ))}
                </div>
              </fieldset>

              <div className="mb-4">
                <span className="mb-1.5 block text-[15px] font-bold">Evento</span>
                <div className="flex items-center gap-3 rounded-xl bg-accent/60 px-4 py-3 text-sm">
                  <TreePine className="size-5 flex-none text-forest" />
                  <div>
                    <b className="block text-[15px]">Um Sonho de Natal — Floresta Encantada</b>
                    Transmissão online
                  </div>
                </div>
              </div>

              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label>
                  Não preencha
                  <input tabIndex={-1} autoComplete="off" value={site} onChange={(e) => setSite(e.target.value)} />
                </label>
              </div>

              <label className="mb-5 mt-1 flex items-start gap-2.5 text-[13.5px] leading-snug text-muted-foreground">
                <input
                  type="checkbox"
                  checked={consentimento}
                  onChange={(e) => setConsentimento(e.target.checked)}
                  className="mt-0.5 size-5 flex-none accent-[var(--forest)]"
                />
                <span>
                  Autorizo a NIB Grande Circular a usar estes dados só para entrar em contato comigo e me acompanhar
                  nesta decisão. Posso pedir para apagar quando quiser.
                </span>
              </label>

              <button
                type="submit"
                disabled={enviando}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gold px-4 py-4 text-lg font-bold uppercase tracking-wide text-primary-foreground shadow-[0_6px_0_oklch(0.75_0.16_94)] transition active:translate-y-[3px] active:shadow-[0_3px_0_oklch(0.75_0.16_94)] disabled:opacity-60"
              >
                {enviando ? (
                  <>
                    <Loader2 className="size-5 animate-spin" /> Enviando...
                  </>
                ) : (
                  "Enviar minha decisão"
                )}
              </button>
            </form>
          )}
        </section>

        <footer className="mt-6 text-center text-[13px] leading-relaxed opacity-80">
          Nova Igreja Batista Grande Circular · Av. Autaz Mirim, 7761 — Tancredo Neves, Manaus
          <br />
          <a className="text-gold" href="https://www.instagram.com/nibgrandecircular/" target="_blank" rel="noreferrer">
            @nibgrandecircular
          </a>
        </footer>
      </div>
    </main>
  );
}
