import { useEffect, useMemo, useState } from 'react'
import { Avatar, Badge, Button, Card, Input, Select } from './ui'
import { CondicoesDoGolpe } from './CondicoesDoGolpe'
import { alvosDaMesa, motivoDaListaDeAlvos } from './JutsuCastPanel'
import type { MesaViva } from './JutsuCastPanel'
import { npcActions } from '../lib/npcActions'
import { condicoesDe, efeitoDaCondicao, tirarCondicao } from '../lib/conditions'
import { createJutsuCast, updateNPC } from '../lib/store'
import { rollAsGM } from '../lib/rollFlow'
import { arteDaPeca } from '../lib/tokenArt'
import { bonusDeResistencia, comSinal, lerCriatura, modificadorDa } from '../lib/fichaDaCriatura'
import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS } from '../types'
import type { GameTable, JutsuCast, NPC, Scene } from '../types'

/**
 * Jogar com a criatura, como se joga com um personagem.
 *
 * O mestre tinha números da criatura e um rolador separado; o que faltava era
 * **jogar** com ela: escolher o golpe, mirar em alguém, rolar e ver o dano
 * cair na ficha do alvo. Este painel faz isso pelo MESMO caminho do jogador
 * (a fila de lançamentos), e não por um atalho — é o que dá à criatura os
 * dados animados na tela de todo mundo, a linha no registro da mesa, o dano
 * aplicado no alvo e a condição grudando.
 *
 * Para rolar **em segredo** (uma emboscada, um teste que o grupo não pode
 * ver), o caminho continua sendo a aba Rolagens: o que sai daqui é público
 * por definição, porque é o que a mesa inteira está vendo acontecer.
 */
export function CriaturaEmJogo({
  table,
  npc,
  mesa,
  scene,
  onResolveNow,
}: {
  table: GameTable
  npc: NPC
  mesa: MesaViva
  scene: Scene | null
  onResolveNow: (cast: JutsuCast) => Promise<void>
}) {
  const [acaoId, setAcaoId] = useState('')
  const [alvoRef, setAlvoRef] = useState('')
  const [condicoes, setCondicoes] = useState<string[]>([])
  const [rodadas, setRodadas] = useState<number | undefined>(undefined)
  const [extras, setExtras] = useState<string[]>([])
  const [aviso, setAviso] = useState('')
  const [dano, setDano] = useState(0)
  const [escondido, setEscondido] = useState(false)

  const acoes = useMemo(() => npcActions(npc), [npc])
  const acao = acoes.find((a) => a.id === acaoId)

  // Trocar de golpe recarrega o que ele impõe. Depende só do golpe escolhido:
  // `acao` é objeto novo a cada snapshot da ficha (o PV muda o tempo todo).
  useEffect(() => {
    const escolhido = npcActions(npc).find((a) => a.id === acaoId)
    setCondicoes(escolhido?.conditions ?? [])
    setRodadas(escolhido?.conditionRounds)
    setExtras([])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acaoId, npc.id])

  // O mestre alcança todo mundo; a cena entra só para a tela poder explicar.
  const alvos = alvosDaMesa(mesa, `npc:${npc.id}`, true, { table, scene })
  const motivoAlvos = motivoDaListaDeAlvos(true, table, scene)
  const condicoesDela = condicoesDe(npc, table)
  const chakra = npc.chakra ?? { current: 0, max: 0 }
  const semChakra = (acao?.chakraCost ?? 0) > chakra.current
  const arte = arteDaPeca(npc)
  const leitura = useMemo(() => lerCriatura(npc), [npc])
  const golpes = acoes.filter((a) => a.source !== 'jutsu')
  const jutsusDela = npc.jutsus ?? []

  async function agir() {
    if (!acao) return
    const cast = await createJutsuCast(table.id, {
      casterId: npc.id,
      casterName: npc.name,
      casterKind: 'npc',
      requesterUid: table.gmUid,
      jutsuName: acao.label.split(' · ')[0].replace(/\s*\(.*\)$/, ''),
      classification: acao.source === 'jutsu' ? 'Ninjutsu' : 'Bukijutsu',
      chakraCost: acao.chakraCost,
      mode: acao.mode,
      attackAttribute: acao.attackAttribute,
      proficient: acao.proficient,
      saveAttribute: acao.mode === 'save' ? acao.saveAttribute : undefined,
      damage: acao.damage,
      damageType: acao.damageType,
      onSaveSuccess: acao.onSaveSuccess,
      targetRef: alvoRef || undefined,
      targetName: alvos.find((a) => a.ref === alvoRef)?.name,
      extraBonus: acao.extraBonus,
      weaponId: acao.source === 'weapon' ? acao.id.replace('weapon:', '') : undefined,
      consumesWeapon: acao.source === 'weapon' && /arremesso/i.test(acao.note ?? ''),
      conditions: condicoes.length ? condicoes : undefined,
      conditionRounds: condicoes.length ? rodadas : undefined,
      extraTargetRefs: extras.length ? extras : undefined,
      extraTargetNames: extras.length ? extras.map((r) => alvos.find((a) => a.ref === r)?.name ?? r) : undefined,
    })
    await onResolveNow(cast)
    setAviso('Feito — está no registro da mesa.')
    window.setTimeout(() => setAviso(''), 4000)
  }

  /**
   * Rolagem da ficha (teste, resistência, perícia), com o mesmo d20 da mesa.
   * "Rolar escondido" manda só para o mestre — a emboscada não se entrega.
   */
  async function rolar(descricao: string, modificador: number) {
    await rollAsGM({
      table,
      gmName: npc.name,
      intent: { kind: 'check', description: descricao, modifier: modificador },
      secret: escondido,
    })
    setAviso(`${descricao} rolado${escondido ? ' em segredo (aba Rolagens)' : ''}.`)
    window.setTimeout(() => setAviso(''), 4000)
  }

  /** Escolhe o golpe/jutsu na barra de ação e leva a tela até ela. */
  function usar(id: string) {
    setAcaoId(id)
    window.setTimeout(() => document.getElementById(`agir-${npc.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
  }

  async function mexerPv(delta: number) {
    const novo = Math.max(0, Math.min(npc.hp.max, npc.hp.current + delta))
    await updateNPC(table.id, npc.id, { hp: { ...npc.hp, current: novo } })
  }

  async function mexerChakra(delta: number) {
    const novo = Math.max(0, Math.min(chakra.max, chakra.current + delta))
    await updateNPC(table.id, npc.id, { chakra: { ...chakra, current: novo } })
  }

  const caixa = 'flex flex-col items-center rounded-sm border border-[color:var(--line)] px-2 py-1.5'
  const rotulo = 'font-display text-[10px] uppercase tracking-[0.1em] text-orange-400/60'

  return (
    <Card className="flex min-w-0 flex-col gap-3 p-4" data-ficha-criatura={npc.id}>
      {/* Cabeça: quem é, e se o grupo já sabe dela. */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          {arte.url && <Avatar url={arte.url} name={npc.name} size={52} />}
          <div className="min-w-0">
            <p className="break-words font-display text-base uppercase tracking-[0.06em] text-white">{npc.name}</p>
            <p className="text-[11px] text-orange-400/60">
              {npc.level ? `nível ${npc.level} · ` : ''}
              {npc.visible ? 'visível ao grupo' : 'oculto do grupo'}
              {npc.encontro ? ' · encontro' : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1 text-[11px] text-orange-300" title="Testes, resistências e perícias vão só para você (aba Rolagens)">
            <input type="checkbox" checked={escondido} onChange={(e) => setEscondido(e.target.checked)} data-rolar-escondido />
            rolar escondido
          </label>
          <Badge tone={npc.hp.current === 0 ? 'bad' : 'default'}>{npc.hp.current === 0 ? 'fora de combate' : 'em jogo'}</Badge>
        </div>
      </div>

      {/* Os números que mudam no meio da luta. */}
      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
        <div className={caixa}>
          <span className={rotulo}>PV</span>
          <div className="flex items-center gap-1">
            <button className="px-1 text-orange-400 hover:text-orange-200" title="Tirar PV" onClick={() => mexerPv(-Math.max(1, dano))} data-pv-menos>
              −
            </button>
            <b className={`text-sm ${npc.hp.current <= npc.hp.max * 0.2 ? 'text-red-300' : 'text-white'}`} data-pv-atual>
              {npc.hp.current}/{npc.hp.max}
            </b>
            <button className="px-1 text-orange-400 hover:text-orange-200" title="Curar PV" onClick={() => mexerPv(Math.max(1, dano))}>
              +
            </button>
          </div>
        </div>
        <div className={caixa}>
          <span className={rotulo}>Chakra</span>
          <div className="flex items-center gap-1">
            <button className="px-1 text-orange-400 hover:text-orange-200" onClick={() => mexerChakra(-Math.max(1, dano))} disabled={chakra.max === 0}>
              −
            </button>
            <b className="text-sm text-white">{chakra.max > 0 ? `${chakra.current}/${chakra.max}` : '—'}</b>
            <button className="px-1 text-orange-400 hover:text-orange-200" onClick={() => mexerChakra(Math.max(1, dano))} disabled={chakra.max === 0}>
              +
            </button>
          </div>
        </div>
        <div className={caixa}>
          <span className={rotulo}>quanto</span>
          <Input
            type="number"
            min={0}
            value={dano || ''}
            placeholder="1"
            title="Quanto os botões − e + tiram ou devolvem"
            className="w-14 px-1 py-0 text-center text-xs"
            onChange={(e) => setDano(Number(e.target.value) || 0)}
            data-quanto
          />
        </div>
        <div className={caixa}>
          <span className={rotulo}>CA</span>
          <b className="text-sm text-white">{npc.armorClass}</b>
        </div>
        <div className={caixa}>
          <span className={rotulo}>PR</span>
          <b className="text-sm text-white">{npc.resistancePoints}</b>
        </div>
        <div className={caixa}>
          <span className={rotulo}>desloc.</span>
          <b className="text-sm text-white">{leitura.deslocamento ?? '—'}</b>
        </div>
      </div>

      {condicoesDela.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {condicoesDela.map((c) => (
            <button
              key={c.name}
              title={`${efeitoDaCondicao(c.name)}\n(clique para tirar)`}
              className="rounded-sm border border-[color:var(--orange)] px-1.5 py-0.5 font-display text-[10px] uppercase tracking-[0.08em] text-[color:var(--orange)] hover:border-red-500 hover:text-red-300"
              onClick={() => updateNPC(table.id, npc.id, { conditions: tirarCondicao(condicoesDela, c.name) })}
            >
              {c.name}
              {c.rounds !== undefined ? ` ${c.rounds}r` : ''}
            </button>
          ))}
        </div>
      )}

      {/* Atributos: tocar rola o teste; embaixo, a resistência (★ = proficiente). */}
      <div className="flex flex-col gap-1">
        <p className={rotulo}>Atributos — toque para rolar o teste · resistência embaixo (★ proficiente, +{leitura.proficiencia})</p>
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {ATTRIBUTE_KEYS.map((k) => {
            const mod = modificadorDa(npc, k)
            const res = bonusDeResistencia(npc, leitura, k)
            const prof = leitura.resistencias.includes(k)
            return (
              <div key={k} className="flex flex-col gap-1">
                <button
                  className={`${caixa} hover:border-[color:var(--orange)]`}
                  onClick={() => rolar(`Teste de ${ATTRIBUTE_LABELS[k]}`, mod)}
                  data-teste={k}
                >
                  <span className={rotulo}>{ATTRIBUTE_LABELS[k].slice(0, 3)}</span>
                  <b className="text-base text-white">{comSinal(mod)}</b>
                  <span className="text-[10px] text-orange-400/50">{npc.attributes?.[k] ?? '—'}</span>
                </button>
                <button
                  className={`rounded-sm border px-1 py-0.5 text-[11px] hover:border-[color:var(--orange)] ${prof ? 'border-[color:var(--orange)]/60 text-orange-200' : 'border-[color:var(--line)] text-orange-400/70'}`}
                  onClick={() => rolar(`Resistência de ${ATTRIBUTE_LABELS[k]}`, res)}
                  title={`Resistência de ${ATTRIBUTE_LABELS[k]}`}
                  data-resistencia={k}
                >
                  {prof ? '★ ' : ''}res. {comSinal(res)}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* Perícias e sentidos. */}
      {(leitura.pericias.length > 0 || leitura.sentidos.length > 0) && (
        <div className="flex flex-col gap-1">
          <p className={rotulo}>Perícias — toque para rolar</p>
          <div className="flex flex-wrap gap-1.5">
            {leitura.pericias.map((p) => (
              <button
                key={p.nome}
                className="rounded-sm border border-[color:var(--line)] px-2 py-0.5 text-xs text-orange-100 hover:border-[color:var(--orange)]"
                onClick={() => rolar(`${p.nome} (${ATTRIBUTE_LABELS[p.atributo]})`, p.bonus)}
                data-pericia={p.nome}
              >
                {p.nome} <b>{comSinal(p.bonus)}</b>
              </button>
            ))}
          </div>
          {leitura.sentidos.length > 0 && <p className="text-[11px] text-orange-300/70">Sentidos: {leitura.sentidos.join(' · ')}</p>}
        </div>
      )}

      {/* Golpes e jutsus: tocar escolhe; a barra "Agir" mira e rola. */}
      {golpes.length > 0 && (
        <div className="flex flex-col gap-1">
          <p className={rotulo}>Golpes — toque para usar</p>
          <div className="flex flex-wrap gap-1.5">
            {golpes.map((a) => (
              <button
                key={a.id}
                className={`rounded-sm border px-2 py-1 text-xs ${acaoId === a.id ? 'border-[color:var(--orange)] bg-[color:var(--orange)]/15 text-white' : 'border-[color:var(--line)] text-orange-100 hover:border-[color:var(--orange)]'}`}
                onClick={() => usar(a.id)}
                data-golpe={a.id}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {jutsusDela.length > 0 && (
        <div className="flex flex-col gap-1">
          <p className={rotulo}>Jutsus — chakra {chakra.current}/{chakra.max}</p>
          {jutsusDela.map((j) => (
            <details key={j.id} className="rounded-sm border border-[color:var(--line)] px-2 py-1 text-xs" data-jutsu-criatura={j.name}>
              <summary className="flex cursor-pointer flex-wrap items-center gap-2 text-orange-100">
                <span className="min-w-0 flex-1 break-words">{j.name}</span>
                {j.chakraCost && <span className="text-[11px] text-orange-400/60">{j.chakraCost}</span>}
                <button
                  className={`rounded-sm border px-2 py-0.5 text-[11px] ${acaoId === `jutsu:${j.id}` ? 'border-[color:var(--orange)] text-white' : 'border-[color:var(--line)] text-orange-300 hover:border-[color:var(--orange)]'}`}
                  onClick={(e) => {
                    e.preventDefault()
                    usar(`jutsu:${j.id}`)
                  }}
                >
                  usar
                </button>
              </summary>
              {j.details && <p className="mt-1 whitespace-pre-line text-[11px] leading-relaxed text-orange-300/70">{j.details}</p>}
            </details>
          ))}
        </div>
      )}

      {/* A barra de ação: o que faz, em quem, e o que isso impõe. */}
      {acoes.length > 0 ? (
        <div id={`agir-${npc.id}`} className="well flex flex-col gap-2 rounded-sm p-2.5">
          <div className="flex min-w-0 flex-wrap items-end gap-2">
            <label className="flex min-w-0 flex-1 flex-col gap-1 text-[11px] text-orange-400/60">
              o que ela faz
              <Select value={acaoId} onChange={(e) => setAcaoId(e.target.value)} className="text-xs" data-acao-criatura>
                <option value="">Escolha um golpe ou jutsu...</option>
                {acoes.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </Select>
            </label>
            <label className="flex min-w-0 flex-1 flex-col gap-1 text-[11px] text-orange-400/60">
              alvo
              <Select value={alvoRef} onChange={(e) => setAlvoRef(e.target.value)} className="text-xs" data-alvo-criatura>
                <option value="">Sem alvo — só rolar</option>
                {alvos.map((a) => (
                  <option key={a.ref} value={a.ref}>
                    {a.name}
                  </option>
                ))}
              </Select>
            </label>
            <Button variant="primary" className="shrink-0" disabled={!acao || semChakra} onClick={agir} data-agir-criatura>
              Agir
            </Button>
          </div>
          {motivoAlvos && <p className="text-[11px] text-orange-400/50">{motivoAlvos}</p>}

          {acao && (
            <CondicoesDoGolpe
              condicoes={condicoes}
              onCondicoes={setCondicoes}
              rodadas={rodadas}
              onRodadas={setRodadas}
              area={acao.area}
              alvos={alvos}
              extras={extras}
              onExtras={setExtras}
              alvoPrincipal={alvoRef}
            />
          )}

          {acao && (
            <p className="text-[11px] text-orange-400/60">
              {acao.mode === 'attack'
                ? `ataque${acao.extraBonus ? ` +${acao.extraBonus}` : ''} contra a CA`
                : acao.mode === 'save'
                  ? `o alvo resiste com ${ATTRIBUTE_LABELS[acao.saveAttribute ?? 'constitution']}`
                  : 'sem rolagem'}
              {acao.damage ? ` · ${acao.damage}` : ''}
              {acao.chakraCost ? ` · ${acao.chakraCost} de chakra` : ''}
              {acao.note ? ` · ${acao.note}` : ''}
              {semChakra ? ' · chakra insuficiente' : ''}
            </p>
          )}
          <p className="text-[11px] text-orange-400/50">
            Agir é sempre à vista do grupo: dados na tela, linha no registro e o dano já cai na ficha do alvo.
          </p>
        </div>
      ) : (
        <p className="text-[11px] text-orange-400/50">
          Esta criatura não tem golpe, arma nem jutsu. Dê algum na aba NPCs para poder jogar com ela.
        </p>
      )}

      {aviso && <p className="text-[11px] text-emerald-300" data-aviso-criatura>{aviso}</p>}

      {/* Características: o que ela sabe fazer além dos números. */}
      {leitura.caracteristicas.length > 0 && (
        <div className="flex flex-col gap-1">
          <p className={rotulo}>Características</p>
          {leitura.caracteristicas.map((c) => (
            <details key={c.titulo} className="rounded-sm border border-[color:var(--line)] px-2 py-1 text-xs">
              <summary className="cursor-pointer text-orange-100">{c.titulo}</summary>
              <p className="mt-1 whitespace-pre-line text-[11px] leading-relaxed text-orange-300/70">{c.texto}</p>
            </details>
          ))}
        </div>
      )}
    </Card>
  )
}
