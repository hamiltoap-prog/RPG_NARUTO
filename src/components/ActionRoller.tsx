import { useEffect, useState } from 'react'
import { Badge, Button, Card, Input, SectionTitle, Select, TabChip } from './ui'
import { describeIntent, requestRoll } from '../lib/rollFlow'
import { listenMyRollRequests } from '../lib/store'
import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS, FREE_DICE } from '../types'
import { SKILLS } from '../data/skills'
import { CLASSES } from '../data/classes'
import { effectiveResistance } from '../lib/jutsuCast'
import { condicoesDe } from '../lib/conditions'
import type { TipoDeTeste } from '../lib/veredito'
import type { AttributeKey, Character, GameTable, RollRequest } from '../types'

const ATTACK_PRESETS: { label: string; attribute: AttributeKey }[] = [
  { label: 'Ninjutsu', attribute: 'intelligence' },
  { label: 'Genjutsu', attribute: 'wisdom' },
  { label: 'Taijutsu (Força)', attribute: 'strength' },
  { label: 'Taijutsu (Destreza)', attribute: 'dexterity' },
  { label: 'Bukijutsu (Força)', attribute: 'strength' },
  { label: 'Bukijutsu (Destreza)', attribute: 'dexterity' },
  { label: 'Arma à Distância', attribute: 'dexterity' },
]

/** "pericia:Percepção", "atributo:strength", "resistencia:dexterity". */
function lerEscolha(valor: string): { tipo: TipoDeTeste; atributo: AttributeKey; pericia?: string; rotulo: string } {
  const [tipo, resto] = valor.split(':')
  if (tipo === 'pericia') {
    const sk = SKILLS.find((x) => x.name === resto) ?? SKILLS[0]
    return { tipo: 'pericia', atributo: sk.attribute, pericia: sk.name, rotulo: sk.name }
  }
  const atributo = resto as AttributeKey
  return tipo === 'resistencia'
    ? { tipo: 'resistencia', atributo, rotulo: `Resistência de ${ATTRIBUTE_LABELS[atributo]}` }
    : { tipo: 'atributo', atributo, rotulo: `Teste de ${ATTRIBUTE_LABELS[atributo]}` }
}

export function ActionRoller({
  table,
  character,
  actorName,
  actorIsGM,
  requesterUid,
}: {
  table: GameTable
  character: Character
  actorName: string
  actorIsGM: boolean
  requesterUid: string
}) {
  const [mode, setMode] = useState<'check' | 'attack' | 'damage' | 'free'>('check')

  // Rolador livre: d4 a d100, para o que as regras não preveem.
  const [freeSides, setFreeSides] = useState(20)
  const [freeCount, setFreeCount] = useState(1)
  const [freeMod, setFreeMod] = useState(0)

  // O teste: perícia, atributo ou resistência. A proficiência vem da ficha
  // (perícias do clã e da criação; resistências da classe), e dá para mudar.
  const resistenciasDaClasse = CLASSES.find((c) => c.id === character.classId)?.savingThrows ?? []
  const proficienteEm = (pericia: string) => (character.proficiencies ?? []).includes(pericia)
  const [oQue, setOQue] = useState('pericia:Percepção')
  const [proficient, setProficient] = useState(() => proficienteEm('Percepção'))
  const teste = lerEscolha(oQue)
  function escolher(valor: string) {
    setOQue(valor)
    const t = lerEscolha(valor)
    setProficient(t.tipo === 'pericia' ? proficienteEm(t.pericia ?? '') : t.tipo === 'resistencia' ? resistenciasDaClasse.includes(t.atributo) : false)
  }
  // PR de quem rola, com o que as condições somam: é o número a bater.
  const meuPR = effectiveResistance(character.resistancePoints, condicoesDe(character, table).map((c) => c.name))

  const [attackPreset, setAttackPreset] = useState(0)
  const [attackProficient, setAttackProficient] = useState(true)

  const [damageNotation, setDamageNotation] = useState('1d6')
  const [critical, setCritical] = useState(false)

  const [feedback, setFeedback] = useState('')
  const [myRequests, setMyRequests] = useState<RollRequest[]>([])

  useEffect(() => {
    if (actorIsGM) return
    return listenMyRollRequests(table.id, character.id, setMyRequests)
  }, [table.id, character.id, actorIsGM])

  const pending = myRequests.filter((r) => r.status === 'pending')
  const lastResolved = myRequests.find((r) => r.status !== 'pending')

  async function send(intent: Parameters<typeof requestRoll>[0]['intent']) {
    try {
      const result = await requestRoll({ table, character, actorName, actorIsGM, requesterUid, intent })
      setFeedback(result.pending ? 'Pedido enviado — aguardando o mestre liberar.' : (result.summary ?? ''))
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Não foi possível rolar.')
    }
  }

  const needsApproval = !actorIsGM && table.requireRollApproval

  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SectionTitle>Ações</SectionTitle>
        {needsApproval && <Badge tone="warn">o mestre libera cada rolagem</Badge>}
      </div>

      <div className="flex gap-1.5">
        {(
          [
            ['check', 'Teste'],
            ['attack', 'Ataque'],
            ['damage', 'Dano'],
            ['free', 'Dados livres'],
          ] as const
        ).map(([key, label]) => (
          <TabChip key={key} active={mode === key} className="px-3 py-1 text-xs" onClick={() => setMode(key)}>
            {label}
          </TabChip>
        ))}
      </div>

      {mode === 'check' && (
        <div className="flex flex-col gap-2" data-teste-do-jogador>
          <div className="flex flex-wrap items-end gap-2">
            <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs text-orange-400/60">
              o que testar
              <Select value={oQue} onChange={(e) => escolher(e.target.value)} data-o-que-testar>
                <optgroup label="Perícias (★ = você é proficiente)">
                  {SKILLS.map((sk) => (
                    <option key={sk.name} value={`pericia:${sk.name}`}>
                      {proficienteEm(sk.name) ? '★ ' : ''}
                      {sk.name} ({ATTRIBUTE_LABELS[sk.attribute]})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Atributos">
                  {ATTRIBUTE_KEYS.map((k) => (
                    <option key={k} value={`atributo:${k}`}>
                      Teste de {ATTRIBUTE_LABELS[k]}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Resistências (★ = da sua classe)">
                  {ATTRIBUTE_KEYS.map((k) => (
                    <option key={k} value={`resistencia:${k}`}>
                      {resistenciasDaClasse.includes(k) ? '★ ' : ''}Resistência de {ATTRIBUTE_LABELS[k]}
                    </option>
                  ))}
                </optgroup>
              </Select>
            </label>
            <label className="flex items-center gap-1.5 pb-1.5 text-xs text-orange-200">
              <input type="checkbox" checked={proficient} onChange={(e) => setProficient(e.target.checked)} />
              proficiente (+{character.proficiencyBonus})
            </label>
            <Button
              variant="primary"
              data-rolar-teste
              onClick={() =>
                send({
                  kind: 'check',
                  description: describeIntent(teste.rotulo, teste.tipo === 'pericia' ? ATTRIBUTE_LABELS[teste.atributo] : undefined, proficient),
                  attribute: teste.atributo,
                  modifier: character.modifiers[teste.atributo],
                  proficient,
                  proficiencyBonus: character.proficiencyBonus,
                  pr: meuPR,
                  teste: teste.tipo,
                  pericia: teste.pericia,
                })
              }
            >
              {needsApproval ? 'Pedir Rolagem' : 'Rolar'}
            </Button>
          </div>
          <p className="text-[11px] text-orange-300/60">
            {SKILLS.find((sk) => sk.name === teste.pericia)?.description ?? ''} Dá certo com {meuPR} ou mais no total (o seu PR).
          </p>
        </div>
      )}

      {mode === 'attack' && (
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <p className="mb-1 text-xs text-orange-400/60">Tipo</p>
            <Select value={attackPreset} onChange={(e) => setAttackPreset(Number(e.target.value))}>
              {ATTACK_PRESETS.map((p, i) => (
                <option key={p.label} value={i}>
                  {p.label}
                </option>
              ))}
            </Select>
          </div>
          <label className="flex items-center gap-1.5 text-xs text-orange-200">
            <input type="checkbox" checked={attackProficient} onChange={(e) => setAttackProficient(e.target.checked)} />
            Proficiente
          </label>
          <Button
            variant="primary"
            onClick={() => {
              const preset = ATTACK_PRESETS[attackPreset]
              return send({
                kind: 'attack',
                description: `Ataque (${preset.label})`,
                attribute: preset.attribute,
                modifier: character.modifiers[preset.attribute],
                proficient: attackProficient,
                proficiencyBonus: character.proficiencyBonus,
              })
            }}
          >
            {needsApproval ? 'Pedir Rolagem' : 'Rolar'}
          </Button>
        </div>
      )}

      {mode === 'damage' && (
        <div className="flex flex-wrap items-end gap-2">
          <Input placeholder="1d8+3" value={damageNotation} onChange={(e) => setDamageNotation(e.target.value)} className="w-24" />
          <label className="flex items-center gap-1.5 text-xs text-orange-200">
            <input type="checkbox" checked={critical} onChange={(e) => setCritical(e.target.checked)} />
            Crítico (×Prof.)
          </label>
          <Button
            variant="primary"
            onClick={() =>
              send({
                kind: 'damage',
                description: `Dano (${damageNotation})`,
                notation: damageNotation,
                critical,
                proficiencyBonus: character.proficiencyBonus,
              })
            }
          >
            {needsApproval ? 'Pedir Rolagem' : 'Rolar'}
          </Button>
        </div>
      )}

      {mode === 'free' && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1 text-xs text-orange-400/60">
            quantos
            <Input
              type="number"
              min={1}
              max={20}
              value={freeCount}
              onChange={(e) => setFreeCount(Math.min(20, Math.max(1, Number(e.target.value) || 1)))}
              className="w-20"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-orange-400/60">
            dado
            <Select value={freeSides} onChange={(e) => setFreeSides(Number(e.target.value))} className="w-24">
              {FREE_DICE.map((d) => (
                <option key={d} value={d}>
                  d{d}
                </option>
              ))}
            </Select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-orange-400/60">
            modificador
            <Input type="number" value={freeMod} onChange={(e) => setFreeMod(Number(e.target.value) || 0)} className="w-24" />
          </label>
          <Button
            variant="primary"
            onClick={() => {
              const notacao = `${freeCount}d${freeSides}${freeMod ? (freeMod > 0 ? `+${freeMod}` : freeMod) : ''}`
              send({ kind: 'free', description: notacao, notation: notacao })
            }}
          >
            {needsApproval ? 'Pedir Rolagem' : 'Rolar'}
          </Button>
        </div>
      )}

      {feedback && (
        <div className="well rounded-sm p-2 text-sm text-orange-100">
          <Badge tone="good">resultado</Badge> <span className="ml-1">{feedback}</span>
        </div>
      )}

      {pending.length > 0 && (
        <div className="well flex flex-col gap-1 rounded-lg p-2 text-xs">
          <p className="font-semibold text-amber-200">Esperando o mestre liberar:</p>
          {pending.map((r) => (
            <p key={r.id} className="text-orange-200">
              • {r.description}
            </p>
          ))}
        </div>
      )}

      {lastResolved?.status === 'denied' && (
        <p className="text-xs text-red-300">
          O mestre negou: {lastResolved.description}
          {lastResolved.deniedReason ? ` — ${lastResolved.deniedReason}` : ''}
        </p>
      )}
    </Card>
  )
}
