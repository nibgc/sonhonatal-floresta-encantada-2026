import { createServerFn } from "@tanstack/react-start";

// Opções iguais às da "Ficha de Decisão" (Google Forms da secretaria).
export const ESTADOS_CIVIS = ["Solteiro", "Casado", "Viúvo"] as const;
export const SEXOS = ["Masculino", "Feminino"] as const;
export const DECISOES = [
  "Aceitar Jesus como Senhor e Salvador",
  "Reconciliar/Renovar meu compromisso com Jesus",
] as const;

export type Decisao = {
  nome: string;
  telefone: string;
  email: string;
  estadoCivil: string;
  sexo: string;
  idade: number;
  decisao: string;
  consentimento: boolean;
  site?: string; // armadilha para robôs
};

const FORM_URL_PADRAO =
  "https://docs.google.com/forms/d/e/1FAIpQLSc6wDJjKqv2N9-LwaXfm9pysaEn4rvhKdcSFfaU4UreiXIy0w/formResponse";

const ENTRY = {
  nome: "entry.1796063025",
  telefone: "entry.1715561521",
  email: "entry.1581776081",
  estadoCivil: "entry.72616806",
  sexo: "entry.1378152967",
  idade: "entry.2084425241",
  decisao: "entry.1621394609",
  evento: "entry.1826771221",
};

const CODIGO_DECISAO: Record<string, string> = {
  [DECISOES[0]]: "aceitou_jesus",
  [DECISOES[1]]: "reconciliacao",
};

const limpa = (v: unknown, max = 200) =>
  String(v ?? "")
    .replace(/[\u0000-\u001f]/g, " ")
    .trim()
    .slice(0, max);

export function validaDecisao(input: unknown): Decisao {
  const b = (input ?? {}) as Record<string, unknown>;
  const d: Decisao = {
    nome: limpa(b.nome, 120),
    telefone: limpa(b.telefone, 20),
    email: limpa(b.email, 120),
    estadoCivil: limpa(b.estadoCivil, 20),
    sexo: limpa(b.sexo, 20),
    idade: parseInt(String(b.idade ?? ""), 10),
    decisao: limpa(b.decisao, 80),
    consentimento: b.consentimento === true,
    site: limpa(b.site, 50),
  };
  if (d.site) return d; // robô: o servidor ignora
  const digitos = d.telefone.replace(/\D/g, "");
  if (
    d.nome.length < 3 ||
    digitos.length < 10 ||
    !(ESTADOS_CIVIS as readonly string[]).includes(d.estadoCivil) ||
    !(SEXOS as readonly string[]).includes(d.sexo) ||
    !(d.idade > 0 && d.idade < 121) ||
    !(DECISOES as readonly string[]).includes(d.decisao) ||
    !d.consentimento ||
    (d.email !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))
  ) {
    throw new Error("Dados inválidos");
  }
  return d;
}

function partesManaus(d: Date) {
  return Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Manaus",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      weekday: "short",
      hourCycle: "h23",
    })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  );
}

function hojeManaus() {
  const agora = new Date();
  let p = partesManaus(agora);
  // Madrugada (até 5h): ainda conta como a sessão das 20h da noite anterior.
  const madrugada = Number(p.hour) < 5;
  if (madrugada) p = partesManaus(new Date(agora.getTime() - 6 * 3600 * 1000));
  // Sessão provável: sáb/dom têm 17h e 20h; quem envia antes das 19h30 assistiu a das 17h.
  const minutos = Number(p.hour) * 60 + Number(p.minute);
  const fimDeSemana = p.weekday === "Sat" || p.weekday === "Sun";
  const sessao = !madrugada && fimDeSemana && minutos < 19 * 60 + 30 ? "17:00" : "20:00";
  return {
    iso: `${p.year}-${p.month}-${p.day}`,
    br: `${p.day}/${p.month}/${p.year}`,
    sessao,
  };
}

const INTEGRACAO_URL_PADRAO =
  "https://nib-integracao.rodrigosamp.chatgpt.site/api/decisoes-online";

export const enviarDecisao = createServerFn({ method: "POST" })
  .inputValidator(validaDecisao)
  .handler(async ({ data: d }) => {
    if (d.site) return { ok: true };

    const env = process.env;
    const dia = hojeManaus();
    const evento = `${env.EVENTO_NOME || "Um Sonho de Natal – Floresta Encantada"} (transmissão online, ${dia.br}, sessão das ${dia.sessao.slice(0, 2)}h)`;
    const digitos = d.telefone.replace(/\D/g, "");

    // 1) Ficha de Decisão (Google Forms) — sempre
    let formOk = false;
    try {
      const p = new URLSearchParams();
      p.set(ENTRY.nome, d.nome);
      p.set(ENTRY.telefone, d.telefone);
      if (d.email) p.set(ENTRY.email, d.email);
      p.set(ENTRY.estadoCivil, d.estadoCivil);
      p.set(ENTRY.sexo, d.sexo);
      p.set(ENTRY.idade, String(d.idade));
      p.set(ENTRY.decisao, d.decisao);
      p.set(ENTRY.evento, evento);
      const r = await fetch(env.FORM_URL || FORM_URL_PADRAO, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: p.toString(),
        redirect: "manual",
      });
      formOk = r.status >= 200 && r.status < 400;
      if (!formOk) console.error("[decisao] Forms respondeu", r.status);
    } catch (e) {
      console.error("[decisao] erro ao enviar ao Forms", e);
    }

    // 2) Painel de Decisões (sistema do Rodrigo) — quando configurado na Vercel
    let painelOk: boolean | null = null;
    const segredo = env.DECISOES_ONLINE_SECRET || env.INTEGRACAO_TOKEN;
    if (segredo) {
      try {
        const r = await fetch(env.INTEGRACAO_URL || INTEGRACAO_URL_PADRAO, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${segredo}`,
          },
          body: JSON.stringify({
            nome: d.nome,
            whatsapp: digitos,
            email: d.email || null,
            estadoCivil: d.estadoCivil,
            sexo: d.sexo,
            idade: d.idade,
            decisao: CODIGO_DECISAO[d.decisao],
            decisaoTexto: d.decisao,
            eventId: Number(env.EVENTO_ID || 2),
            eventDate: dia.iso,
            sessionTime: dia.sessao,
            sessaoInferida: true,
            origem: "online",
            consentimento: true,
            criadoEm: new Date().toISOString(),
          }),
        });
        painelOk = r.ok;
        if (!r.ok) console.error("[decisao] painel respondeu", r.status);
      } catch (e) {
        painelOk = false;
        console.error("[decisao] erro ao enviar ao painel", e);
      }
    }

    if (!formOk && !painelOk) throw new Error("Não foi possível registrar agora");
    return { ok: true };
  });
