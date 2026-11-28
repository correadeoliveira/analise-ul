#!/usr/bin/env python3
"""Read the Formularium Excel and write a contact-free JSON for the panel."""

from __future__ import annotations

import json
import re
import unicodedata
from datetime import datetime
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "FORMULARIUM_ União e Libertação (respostas).xlsx"
OUTPUT = ROOT / "data" / "formularium.json"

SKILLS = [
    ("teologia", "Teologia", "intelectual"),
    ("filosofia", "Filosofia", "intelectual"),
    ("analise", "Análise cultural e social", "intelectual"),
    ("pesquisa", "Pesquisa e investigação intelectual", "intelectual"),
    ("oratoria", "Oratória em público", "comunicacao"),
    ("cameras", "Apresentação diante das câmeras", "comunicacao"),
    ("escuta", "Escuta ativa e acolhimento", "comunicacao"),
    ("redacao", "Redação de artigos e ensaios", "comunicacao"),
    ("persuasiva", "Escrita persuasiva", "comunicacao"),
    ("roteiro", "Roteirização audiovisual", "digital"),
    ("design", "Design gráfico", "digital"),
    ("foto", "Fotografia / Filmagem", "digital"),
    ("edicao", "Edição de vídeo", "digital"),
    ("redes", "Publicação e gestão de redes sociais", "digital"),
    ("programacao", "Programação (código)", "digital"),
    ("eventos", "Organização de eventos", "gestao"),
    ("financeiro", "Gestão financeira e orçamentária", "gestao"),
    ("projetos", "Gestão de projetos", "gestao"),
    ("juridico", "Conhecimento jurídico-administrativo", "gestao"),
    ("prospeccao", "Prospecção de parceiros e instituições", "gestao"),
    ("manual", "Trabalho manual e esforço físico", "maos"),
    ("transporte", "Transporte e condução de veículos", "maos"),
    ("curadoria", "Curadoria cultural e artística", "maos"),
]

FRONTS = [
    ("montfort", "São Luís Maria Grignion de Montfort", "formação e acompanhamento da consagração mariana"),
    ("hugo-ricci", "Hugo de São Vitor e Matteo Ricci", "atividade intelectual, universidades e formação"),
    ("carlo-acutis", "São Carlo Acutis", "formações, catequese, procissões e apostolado junto ao público católico"),
    ("foucauld", "São Charles de Foucauld", "caridade, ação de rua e serviço aos necessitados"),
    ("digital", "Frente Digital / Propaganda Fidei", "conteúdo, redes, vídeo, site e evangelização digital"),
    ("tradicao-acao", "Tradição e Ação", "tradição católica, doutrina, liturgia e produção de conteúdo"),
    ("profeta-elias", "Profeta Elias", "diálogo com evangélicos, estudo e perscruta bíblica"),
    ("espirito-familia", "Espírito de Família", "famílias, casais e formação"),
    ("pro-vida", "Pró-Vida", "valorização da vida e iniciativas concretas"),
    ("operacional", "Apoio operacional, secretaria ou logística", ""),
    ("orientar", "Ainda não sei; desejo ser orientado", ""),
    ("atividades-grupo", "Atividades de grupo", ""),
]

# Full option strings as they appear in the spreadsheet (longest first when matching).
FRONT_OPTIONS = [
    "São Luís Maria Grignion de Montfort — formação e acompanhamento da consagração mariana",
    "Hugo de São Vitor e Matteo Ricci — atividade intelectual, universidades e formação",
    "São Carlo Acutis — formações, catequese, procissões e apostolado junto ao público católico",
    "São Charles de Foucauld — caridade, ação de rua e serviço aos necessitados",
    "Frente Digital / Propaganda Fidei — conteúdo, redes, vídeo, site e evangelização digital",
    "Tradição e Ação — tradição católica, doutrina, liturgia e produção de conteúdo",
    "Profeta Elias — diálogo com evangélicos, estudo e perscruta bíblica",
    "Espírito de Família — famílias, casais e formação",
    "Pró-Vida — valorização da vida e iniciativas concretas",
    "Apoio operacional, secretaria ou logística",
    "Ainda não sei; desejo ser orientado",
    "Atividades de grupo",
]

FRONT_BY_OPTION = {
    "São Luís Maria Grignion de Montfort — formação e acompanhamento da consagração mariana": "montfort",
    "Hugo de São Vitor e Matteo Ricci — atividade intelectual, universidades e formação": "hugo-ricci",
    "São Carlo Acutis — formações, catequese, procissões e apostolado junto ao público católico": "carlo-acutis",
    "São Charles de Foucauld — caridade, ação de rua e serviço aos necessitados": "foucauld",
    "Frente Digital / Propaganda Fidei — conteúdo, redes, vídeo, site e evangelização digital": "digital",
    "Tradição e Ação — tradição católica, doutrina, liturgia e produção de conteúdo": "tradicao-acao",
    "Profeta Elias — diálogo com evangélicos, estudo e perscruta bíblica": "profeta-elias",
    "Espírito de Família — famílias, casais e formação": "espirito-familia",
    "Pró-Vida — valorização da vida e iniciativas concretas": "pro-vida",
    "Apoio operacional, secretaria ou logística": "operacional",
    "Ainda não sei; desejo ser orientado": "orientar",
    "Atividades de grupo": "atividades-grupo",
}

APOIO = [
    "Desenvolvimento dos meus dons, capacidades e potencialidades",
    "Maior integração e fortalecimento dos vínculos de fraternidade com os membros",
    "Discernimento pessoal e orientação sobre os próximos passos da minha caminhada",
    "Identificação de maneiras concretas de contribuir para o apostolado",
    "Formação intelectual e aprofundamento de conhecimentos",
    "Retomada ou fortalecimento da minha participação na UL",
    "Aprofundamento da vida cristã e espiritual",
    "No momento, não identifico uma necessidade específica.",
]

DIMENSOES = [
    "Diplomacia e diálogo com diferentes pessoas e instituições",
    "Desenvolvimento de dons, talentos e capacidades",
    "Fraternidade e convivência com os demais membros",
    "Caridade e serviço aos necessitados",
    "Apostolado e evangelização",
    "Vida espiritual e oração",
    "Formação intelectual",
]

ACOMPANHAMENTO = [
    "Conversas individuais por chamada de vídeo",
    "Participação em grupos de estudo ou discussão",
    "Materiais e recomendações para estudo individual",
    "Conversas individuais presenciais",
    "Encontros presenciais coletivos",
    "Orientação por mensagens",
    "Não tenho preferência",
]

RESPONSABILIDADES = [
    "Cuidado dos pais ou de outros familiares",
    "Cuidados com a saúde ou tratamentos",
    "Cuidado e educação dos filhos",
    "Responsabilidades domésticas",
    "Matrimônio e vida conjugal",
    "Namoro ou noivado",
]

PUBLICOS = [
    "Pessoas de outras tradições religiosas",
    "Pessoas em situação de vulnerabilidade",
    "Evangélicos / protestantes",
    "Empresários e profissionais",
    "Sacerdotes / religiosos",
    "Lideranças institucionais",
    "Pessoas sem religião",
    "Universitários",
    "Acadêmicos",
    "Católicos",
    "Ortodoxos",
    "Famílias",
    "Jovens",
    "Todos",
]

DM_PRIORIDADES = [
    "Constituição de uma reserva financeira para necessidades futuras.",
    "Organização de encontros e atividades apostólicas.",
    "Aquisição de materiais necessários às atividades.",
    "Manutenção das despesas correntes da UL.",
    "Produção e divulgação de conteúdo.",
    "Não tenho uma opinião formada sobre o assunto.",
    "Ações de caridade e voluntariado.",
]

DM_NECESSIDADE = [
    "Aquisição de materiais necessários à realização de atividades da UL",
    "Despesas para participação em eventos e atividades apostólicas",
    "No momento, não tenho nenhuma necessidade financeira a indicar",
    "Auxílio com despesas de transporte para atividades da UL",
    "Aquisição de livros e materiais de estudo",
]

COMUNICADOS = [
    "Stories e posts no Instagram",
    "Reuniões por chamada de vídeo",
    "No seu privado, WhatsApp",
    "E-mail / Newsletter",
    "Reuniões Presenciais",
    "Grupos do WhatsApp",
    "Canais de WhatsApp",
]

MOTIVACOES = [
    "Ampliar meu círculo de relações e conhecer pessoas com interesses afins",
    "Assumir responsabilidades e colaborar na condução das iniciativas",
    "Participar de iniciativas intelectuais, culturais, sociais ou públicas",
    "Aprofundar minha vida cristã e viver mais coerentemente minhas convicções",
    "Servir aos outros e contribuir para iniciativas de interesse comum",
    "Colocar meus dons, conhecimentos e experiências a serviço",
    "Desenvolver capacidades e adquirir novas experiências",
    "Fortalecer os vínculos de fraternidade com os demais membros",
    "Contribuir para a missão e o apostolado da UL",
]

DAYS = [
    "Domingo",
    "Segunda-feira",
    "Terça-feira",
    "Quarta-feira",
    "Quinta-feira",
    "Sexta-feira",
    "Sábado",
]
PERIODS = ["Manhã", "Tarde", "Noite"]

REGION_RULES = [
    ("abc", ["santo andré", "santo andre", "mauá", "maua", "são bernardo", "sao bernardo"]),
    ("oeste-osasco", ["osasco", "pinheiros"]),
    (
        "zona-leste",
        [
            "vila prudente",
            "sapopemba",
            "jardim imperador",
            "vila formosa",
            "formosa",
            "itaquera",
            "graciosa",
            "anália franco",
            "analia franco",
            "mooca",
            "vila celeste",
            "artur alvim",
            "jardim maringá",
            "jardim maringa",
            "cambuci",
        ],
    ),
]


def slugify(text: str) -> str:
    nfkd = unicodedata.normalize("NFKD", text)
    ascii_text = "".join(c for c in nfkd if not unicodedata.combining(c))
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_text.lower()).strip("-")
    return slug or "pessoa"


def clean_text(value) -> str | None:
    if value is None or (isinstance(value, float) and pd.isna(value)):
        return None
    text = str(value).replace("\xa0", " ").strip()
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    if text in {"", ".", "Não", "Não.", "nao", "Nao"}:
        lowered = text.lower().rstrip(".")
        if lowered in {"", ".", "não", "nao"}:
            return None if lowered in {"", "."} else None
    if text in {".", ""}:
        return None
    return text


def match_options(text, options: list[str]) -> tuple[list[str], str | None]:
    raw = clean_text(text)
    if not raw:
        return [], None
    remaining = raw
    found: list[str] = []
    for opt in sorted(options, key=len, reverse=True):
        idx = remaining.find(opt)
        if idx == -1:
            continue
        found.append(opt)
        remaining = remaining[:idx] + remaining[idx + len(opt) :]
    leftover = remaining.replace(",", " ")
    leftover = re.sub(r"\s+", " ", leftover).strip(" -;/")
    return found, leftover or None


def region_of(raw) -> str:
    text = clean_text(raw)
    if not text:
        return "outro"
    key = text.lower()
    for region, needles in REGION_RULES:
        if any(n in key for n in needles):
            return region
    return "outro"


def availability(row: pd.Series) -> dict[str, list[str]]:
    out: dict[str, list[str]] = {}
    for day in DAYS:
        col = f"Qual disponibilidade semanal o senhor possui para o Apostolado? [{day}]"
        matched, _ = match_options(row.get(col), PERIODS)
        ordered = [p for p in PERIODS if p in matched]
        if ordered:
            out[day] = ordered
    return out


def main() -> None:
    df = pd.read_excel(SOURCE)
    df.columns = [c.strip() for c in df.columns]

    people = []
    used_ids: dict[str, int] = {}
    for _, row in df.iterrows():
        name = (clean_text(row["Nome e sobrenome"]) or "Sem nome").strip()
        base = slugify(name)
        n = used_ids.get(base, 0) + 1
        used_ids[base] = n
        person_id = base if n == 1 else f"{base}-{n}"

        submitted = row["Carimbo de data/hora"]
        submitted_iso = pd.Timestamp(submitted).isoformat()

        skills = {}
        for skill_id, col, _group in SKILLS:
            val = row[col]
            skills[skill_id] = int(val) if pd.notna(val) else None

        apoio, apoio_extra = match_options(
            row["Em quais aspectos o senhor gostaria de receber maior apoio da UL neste momento?"],
            APOIO,
        )
        dimensoes, _ = match_options(
            row["Quais destas dimensões despertam maior interesse em sua caminhada atual?"],
            DIMENSOES,
        )
        acompanhamento, _ = match_options(
            row[
                "Sabendo da possibilidade de receber suporte na vivência da fé, qual formato de acompanhamento seria mais conveniente para te ajudar?"
            ],
            ACOMPANHAMENTO,
        )
        responsabilidades, _ = match_options(
            row[
                "Quais responsabilidades pessoais, familiares ou outras circunstâncias, além do âmbito profissional, atualmente mais ocupam seu tempo e atenção?"
            ],
            RESPONSABILIDADES,
        )
        front_opts, _ = match_options(
            row["Quais destas frentes despertam maior afinidade ou desejo de servir?"],
            FRONT_OPTIONS,
        )
        frentes = [FRONT_BY_OPTION[o] for o in front_opts]
        publicos, _ = match_options(
            row["Com quais públicos o senhor possui maior facilidade para dialogar e construir relações?"],
            PUBLICOS,
        )
        dm_prioridades, dm_prioridade_extra = match_options(
            row[
                "Na sua opinião, quais necessidades ou iniciativas o senhor considera prioritárias para a aplicação dos recursos do DM?"
            ],
            DM_PRIORIDADES,
        )
        dm_necessidade, dm_necessidade_extra = match_options(
            row[
                "Existe alguma dessas necessidades financeiras relacionada à sua participação nas atividades da UL que gostaria que a coordenação considerasse na aplicação dos recursos do DM?"
            ],
            DM_NECESSIDADE,
        )
        comunicados, _ = match_options(
            row["Por quais meios o senhor prefere receber comunicados e acompanhar as atividades da UL?"],
            COMUNICADOS,
        )
        motivacoes, motivacao_extra = match_options(
            row["O que mais o motiva a participar da União e Libertação?"],
            MOTIVACOES,
        )

        distintivo = clean_text(row["O senhor já recebeu o distintivo da União e Libertação?"])
        people.append(
            {
                "id": person_id,
                "name": name,
                "submittedAt": submitted_iso,
                "region": region_of(row["Onde o senhor reside atualmente?"]),
                "vertente": clean_text(row["Com qual vertente o senhor(a) mais se identifica?"]),
                "distintivo": distintivo == "Sim, já recebi",
                "formacao": clean_text(
                    row["Como o senhor descreveria atualmente sua caminhada de formação?"]
                ),
                "apoio": apoio,
                "apoioExtra": apoio_extra,
                "dimensoes": dimensoes,
                "crescer": clean_text(
                    row["Em quais aspectos de sua caminhada você sente que mais deseja crescer neste momento?"]
                ),
                "acompanhamento": acompanhamento,
                "skills": skills,
                "profissao": clean_text(
                    row["Qual é sua profissão, curso ou principal ocupação atualmente?"]
                ),
                "disponibilidade": availability(row),
                "compromisso": clean_text(
                    row["Qual frequência de compromisso o senhor consegue assumir atualmente com fidelidade?"]
                ),
                "ocupacao": clean_text(row["Qual é atualmente a sua principal ocupação?"]),
                "responsabilidades": responsabilidades,
                "consideracao": clean_text(
                    row[
                        "Há alguma responsabilidade pessoal, familiar, profissional ou acadêmica que a coordenação deva considerar ao discernir seu apostolado?"
                    ]
                ),
                "dons": clean_text(
                    row[
                        "Quais são os principais dons ou aptidões que o senhor acredita poder colocar a serviço da União e Libertação?"
                    ]
                ),
                "frentes": frentes,
                "situacaoFrentes": clean_text(
                    row["Qual é sua situação atual em relação às frentes selecionadas?"]
                ),
                "contribuir": clean_text(
                    row["De qual maneira você gostaria de contribuir concretamente nas frentes de sua preferência?"]
                ),
                "publicos": publicos,
                "conteudoSemanal": clean_text(
                    row["Como o senhor faria para os grupos da UL produzirem conteúdos nas redes sociais semanalmente?"]
                ),
                "dmPrioridades": dm_prioridades,
                "dmPrioridadeExtra": dm_prioridade_extra,
                "dmSituacao": clean_text(
                    row[
                        "Atualmente, como se dá sua contribuição para o Donativo Mensal (DM) da União e Libertação?"
                    ]
                ),
                "dmNecessidade": dm_necessidade,
                "dmNecessidadeExtra": dm_necessidade_extra,
                "dmFortalecer": clean_text(
                    row["Na sua opinião, o que poderia fortalecer o compromisso dos membros com o Donativo Mensal?"]
                ),
                "comunicados": comunicados,
                "motivacoes": motivacoes,
                "motivacaoExtra": motivacao_extra,
                "expectativas": clean_text(
                    row["Quais são suas principais expectativas em relação à UL neste momento?"]
                ),
                "favorecer": clean_text(
                    row["Comoa UL poderia favorecer melhor sua participação no apostolado?"]
                ),
                "recursoNaoUsado": clean_text(
                    row[
                        "Há algum conhecimento, formação, habilidade ou recurso que o senhor possua e que ainda não tenha encontrado ocasião de empregar no apostolado?"
                    ]
                ),
            }
        )

    stamps = [datetime.fromisoformat(p["submittedAt"]) for p in people]
    payload = {
        "meta": {
            "source": SOURCE.name,
            "periodStart": min(stamps).date().isoformat(),
            "periodEnd": max(stamps).date().isoformat(),
            "n": len(people),
            "note": "Respostas do Formularium. Sem e-mail, WhatsApp, endereço ou aniversário.",
            "skills": [
                {"id": sid, "label": label, "group": group} for sid, label, group in SKILLS
            ],
            "skillGroups": [
                {"id": "intelectual", "label": "Intelectual"},
                {"id": "comunicacao", "label": "Comunicação"},
                {"id": "digital", "label": "Digital"},
                {"id": "gestao", "label": "Gestão"},
                {"id": "maos", "label": "Mãos"},
            ],
            "fronts": [
                {"id": fid, "label": label, "detail": detail} for fid, label, detail in FRONTS
            ],
            "days": DAYS,
            "periods": PERIODS,
            "regions": [
                {"id": "zona-leste", "label": "Zona leste"},
                {"id": "abc", "label": "ABC"},
                {"id": "oeste-osasco", "label": "Oeste / Osasco"},
                {"id": "outro", "label": "Outra região"},
            ],
        },
        "people": people,
    }

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {OUTPUT} ({len(people)} people)")


if __name__ == "__main__":
    main()
