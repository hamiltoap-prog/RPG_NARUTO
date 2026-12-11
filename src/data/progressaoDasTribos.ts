// Tabelas de progressão por rank das 17 tribos de invocação, extraídas de
// docs/rules/04b-invocacoes.md — não editar à mão. "L" e "H" da tabela
// original foram lidos como Grande e Enorme.
import type { ProgressaoDaCriatura } from '../lib/criaturaRapida'

export const PROGRESSAO_DAS_TRIBOS: Record<string, ProgressaoDaCriatura> = {
  "urso": {
    "filtros": [
      "terra"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "M",
        "atributos": {
          "strength": 16,
          "dexterity": 10,
          "constitution": 12,
          "intelligence": 8,
          "wisdom": 12,
          "charisma": 8
        },
        "caracteristica": "Agarrão Kuma",
        "jutsus": {},
        "deslocamento": "9m"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "G",
        "atributos": {
          "strength": 17,
          "dexterity": 12,
          "constitution": 16,
          "intelligence": 10,
          "wisdom": 14,
          "charisma": 8
        },
        "caracteristica": "Ataque Múltiplo",
        "jutsus": {
          "D": 2
        },
        "deslocamento": "9m"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "G",
        "atributos": {
          "strength": 18,
          "dexterity": 13,
          "constitution": 20,
          "intelligence": 10,
          "wisdom": 14,
          "charisma": 10
        },
        "caracteristica": "Resistência Bestial",
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "12m"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "E",
        "atributos": {
          "strength": 20,
          "dexterity": 13,
          "constitution": 24,
          "intelligence": 12,
          "wisdom": 16,
          "charisma": 12
        },
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "12m"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "GG",
        "atributos": {
          "strength": 22,
          "dexterity": 14,
          "constitution": 28,
          "intelligence": 14,
          "wisdom": 18,
          "charisma": 14
        },
        "caracteristica": "Selvageria Primal",
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "15m"
      }
    ]
  },
  "javali": {
    "filtros": [
      "terra"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "M",
        "atributos": {
          "strength": 16,
          "dexterity": 8,
          "constitution": 14,
          "intelligence": 8,
          "wisdom": 10,
          "charisma": 6
        },
        "caracteristica": "Atropelar",
        "jutsus": {},
        "deslocamento": "9m"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "G",
        "atributos": {
          "strength": 18,
          "dexterity": 8,
          "constitution": 16,
          "intelligence": 8,
          "wisdom": 12,
          "charisma": 6
        },
        "jutsus": {
          "D": 2
        },
        "deslocamento": "9m"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "G",
        "atributos": {
          "strength": 20,
          "dexterity": 9,
          "constitution": 20,
          "intelligence": 10,
          "wisdom": 12,
          "charisma": 8
        },
        "caracteristica": "Ataque Múltiplo",
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "9m"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "G",
        "atributos": {
          "strength": 22,
          "dexterity": 10,
          "constitution": 20,
          "intelligence": 12,
          "wisdom": 14,
          "charisma": 10
        },
        "caracteristica": "Implacável",
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "9m"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "G",
        "atributos": {
          "strength": 24,
          "dexterity": 10,
          "constitution": 22,
          "intelligence": 12,
          "wisdom": 14,
          "charisma": 12
        },
        "caracteristica": "Imparável",
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "9m"
      }
    ]
  },
  "cachorro-lobo": {
    "filtros": [
      "ninjutsu-neutro",
      "genjutsu"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "M",
        "atributos": {
          "strength": 14,
          "dexterity": 12,
          "constitution": 10,
          "intelligence": 6,
          "wisdom": 14,
          "charisma": 6
        },
        "caracteristica": "Uivo",
        "jutsus": {},
        "deslocamento": "9m"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "M",
        "atributos": {
          "strength": 16,
          "dexterity": 14,
          "constitution": 12,
          "intelligence": 6,
          "wisdom": 14,
          "charisma": 6
        },
        "caracteristica": "Táticas de Matilha",
        "jutsus": {
          "D": 2
        },
        "deslocamento": "9m"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "G",
        "atributos": {
          "strength": 18,
          "dexterity": 16,
          "constitution": 12,
          "intelligence": 10,
          "wisdom": 14,
          "charisma": 6
        },
        "caracteristica": "Ataque Múltiplo",
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "9m"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "G",
        "atributos": {
          "strength": 20,
          "dexterity": 18,
          "constitution": 14,
          "intelligence": 10,
          "wisdom": 16,
          "charisma": 6
        },
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "9m"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "E",
        "atributos": {
          "strength": 22,
          "dexterity": 20,
          "constitution": 14,
          "intelligence": 10,
          "wisdom": 18,
          "charisma": 6
        },
        "caracteristica": "Mestre da Matilha",
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "9m"
      }
    ]
  },
  "lebre-coelho": {
    "filtros": [
      "vento"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "MN",
        "atributos": {
          "strength": 8,
          "dexterity": 16,
          "constitution": 10,
          "intelligence": 8,
          "wisdom": 12,
          "charisma": 6
        },
        "caracteristica": "Saltador",
        "jutsus": {},
        "deslocamento": "12m"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "P",
        "atributos": {
          "strength": 8,
          "dexterity": 18,
          "constitution": 10,
          "intelligence": 8,
          "wisdom": 12,
          "charisma": 6
        },
        "caracteristica": "Ataque Múltiplo",
        "jutsus": {
          "D": 2
        },
        "deslocamento": "12m"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "M",
        "atributos": {
          "strength": 10,
          "dexterity": 20,
          "constitution": 10,
          "intelligence": 10,
          "wisdom": 14,
          "charisma": 6
        },
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "12m"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "G",
        "atributos": {
          "strength": 10,
          "dexterity": 24,
          "constitution": 12,
          "intelligence": 12,
          "wisdom": 16,
          "charisma": 8
        },
        "caracteristica": "Ataque Múltiplo (2)",
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "18m"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "E",
        "atributos": {
          "strength": 10,
          "dexterity": 26,
          "constitution": 14,
          "intelligence": 12,
          "wisdom": 18,
          "charisma": 8
        },
        "caracteristica": "Queda do Céu",
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "18m"
      }
    ]
  },
  "falc-o-aves-predadoras": {
    "filtros": [
      "vento"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "P",
        "atributos": {
          "strength": 4,
          "dexterity": 16,
          "constitution": 10,
          "intelligence": 6,
          "wisdom": 14,
          "charisma": 6
        },
        "caracteristica": "Acossar",
        "jutsus": {},
        "deslocamento": "9m (Voo)"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "P",
        "atributos": {
          "strength": 4,
          "dexterity": 18,
          "constitution": 10,
          "intelligence": 8,
          "wisdom": 14,
          "charisma": 6
        },
        "caracteristica": "Ataque Múltiplo",
        "jutsus": {
          "D": 2
        },
        "deslocamento": "12m (Voo)"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "M",
        "atributos": {
          "strength": 8,
          "dexterity": 20,
          "constitution": 10,
          "intelligence": 10,
          "wisdom": 16,
          "charisma": 6
        },
        "caracteristica": "Ataque Múltiplo (2)",
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "18m (Voo)"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "G",
        "atributos": {
          "strength": 8,
          "dexterity": 24,
          "constitution": 10,
          "intelligence": 10,
          "wisdom": 18,
          "charisma": 8
        },
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "18m (Voo)"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "E",
        "atributos": {
          "strength": 12,
          "dexterity": 26,
          "constitution": 10,
          "intelligence": 12,
          "wisdom": 20,
          "charisma": 8
        },
        "caracteristica": "Predador",
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "27m (Voo)"
      }
    ]
  },
  "enxame-de-insetos": {
    "filtros": [
      "medico"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "MN",
        "atributos": {
          "strength": 1,
          "dexterity": 14,
          "constitution": 10,
          "intelligence": 6,
          "wisdom": 6,
          "charisma": 1
        },
        "caracteristica": "Enxame",
        "jutsus": {},
        "deslocamento": "9m (Voo)"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "MN",
        "atributos": {
          "strength": 4,
          "dexterity": 16,
          "constitution": 10,
          "intelligence": 6,
          "wisdom": 6,
          "charisma": 1
        },
        "caracteristica": "Ferrão Venenoso",
        "jutsus": {
          "D": 2
        },
        "deslocamento": "12m (Voo)"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "P",
        "atributos": {
          "strength": 6,
          "dexterity": 18,
          "constitution": 12,
          "intelligence": 8,
          "wisdom": 8,
          "charisma": 1
        },
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "18m (Voo)"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "M",
        "atributos": {
          "strength": 8,
          "dexterity": 20,
          "constitution": 12,
          "intelligence": 8,
          "wisdom": 8,
          "charisma": 1
        },
        "caracteristica": "Ataque Múltiplo",
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "18m (Voo)"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "G",
        "atributos": {
          "strength": 10,
          "dexterity": 24,
          "constitution": 14,
          "intelligence": 10,
          "wisdom": 10,
          "charisma": 1
        },
        "caracteristica": "Ataque Múltiplo (2)",
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "27m (Voo)"
      }
    ]
  },
  "lagarto": {
    "filtros": [
      "ninjutsu-neutro",
      "bukijutsu"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "P",
        "atributos": {
          "strength": 8,
          "dexterity": 16,
          "constitution": 12,
          "intelligence": 6,
          "wisdom": 10,
          "charisma": 6
        },
        "caracteristica": "Proficiência em Armas Simples",
        "jutsus": {},
        "deslocamento": "9m"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "M",
        "atributos": {
          "strength": 14,
          "dexterity": 18,
          "constitution": 12,
          "intelligence": 6,
          "wisdom": 10,
          "charisma": 6
        },
        "caracteristica": "Ataque Múltiplo",
        "jutsus": {
          "D": 2
        },
        "deslocamento": "12m"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "M",
        "atributos": {
          "strength": 16,
          "dexterity": 20,
          "constitution": 12,
          "intelligence": 8,
          "wisdom": 10,
          "charisma": 8
        },
        "caracteristica": "Proficiência em Armas Marciais",
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "12m"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "G",
        "atributos": {
          "strength": 18,
          "dexterity": 20,
          "constitution": 14,
          "intelligence": 10,
          "wisdom": 10,
          "charisma": 8
        },
        "caracteristica": "Ataque Múltiplo (2)",
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "15m"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "E",
        "atributos": {
          "strength": 20,
          "dexterity": 24,
          "constitution": 16,
          "intelligence": 10,
          "wisdom": 10,
          "charisma": 8
        },
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "15m"
      }
    ]
  },
  "macaco-primata": {
    "filtros": [
      "taijutsu",
      "bukijutsu"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "M",
        "atributos": {
          "strength": 14,
          "dexterity": 16,
          "constitution": 14,
          "intelligence": 10,
          "wisdom": 10,
          "charisma": 8
        },
        "caracteristica": "Proficiência em Todas as Armas",
        "jutsus": {},
        "deslocamento": "9m"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "M",
        "atributos": {
          "strength": 16,
          "dexterity": 18,
          "constitution": 14,
          "intelligence": 10,
          "wisdom": 12,
          "charisma": 8
        },
        "caracteristica": "Transformação",
        "jutsus": {
          "D": 2
        },
        "deslocamento": "12m"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "M",
        "atributos": {
          "strength": 18,
          "dexterity": 20,
          "constitution": 14,
          "intelligence": 12,
          "wisdom": 12,
          "charisma": 8
        },
        "caracteristica": "Ataque Múltiplo",
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "12m"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "M",
        "atributos": {
          "strength": 20,
          "dexterity": 20,
          "constitution": 14,
          "intelligence": 14,
          "wisdom": 14,
          "charisma": 8
        },
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "15m"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "M",
        "atributos": {
          "strength": 24,
          "dexterity": 24,
          "constitution": 16,
          "intelligence": 14,
          "wisdom": 14,
          "charisma": 8
        },
        "caracteristica": "Transformação Perfeita",
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "15m"
      }
    ]
  },
  "boi-carneiro": {
    "filtros": [
      "terra"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "M",
        "atributos": {
          "strength": 18,
          "dexterity": 8,
          "constitution": 16,
          "intelligence": 6,
          "wisdom": 8,
          "charisma": 10
        },
        "caracteristica": "Atropelar",
        "jutsus": {},
        "deslocamento": "12m"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "M",
        "atributos": {
          "strength": 20,
          "dexterity": 10,
          "constitution": 18,
          "intelligence": 6,
          "wisdom": 8,
          "charisma": 10
        },
        "caracteristica": "Empalar",
        "jutsus": {
          "D": 2
        },
        "deslocamento": "15m"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "M",
        "atributos": {
          "strength": 22,
          "dexterity": 10,
          "constitution": 20,
          "intelligence": 8,
          "wisdom": 8,
          "charisma": 12
        },
        "caracteristica": "Ataque Múltiplo",
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "18m"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "G",
        "atributos": {
          "strength": 24,
          "dexterity": 12,
          "constitution": 20,
          "intelligence": 10,
          "wisdom": 10,
          "charisma": 12
        },
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "18m"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "E",
        "atributos": {
          "strength": 28,
          "dexterity": 14,
          "constitution": 22,
          "intelligence": 10,
          "wisdom": 10,
          "charisma": 12
        },
        "caracteristica": "Debandada",
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "22m"
      }
    ]
  },
  "rato": {
    "filtros": [
      "medico"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "P",
        "atributos": {
          "strength": 8,
          "dexterity": 12,
          "constitution": 10,
          "intelligence": 6,
          "wisdom": 12,
          "charisma": 6
        },
        "caracteristica": "Ataque Múltiplo",
        "jutsus": {},
        "deslocamento": "13m"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "M",
        "atributos": {
          "strength": 10,
          "dexterity": 16,
          "constitution": 12,
          "intelligence": 6,
          "wisdom": 12,
          "charisma": 6
        },
        "caracteristica": "Venenoso",
        "jutsus": {
          "D": 2
        },
        "deslocamento": "13m"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "M",
        "atributos": {
          "strength": 10,
          "dexterity": 20,
          "constitution": 14,
          "intelligence": 8,
          "wisdom": 12,
          "charisma": 6
        },
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "18m"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "G",
        "atributos": {
          "strength": 12,
          "dexterity": 20,
          "constitution": 14,
          "intelligence": 10,
          "wisdom": 12,
          "charisma": 6
        },
        "caracteristica": "Veneno Extremo",
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "18m"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "E",
        "atributos": {
          "strength": 14,
          "dexterity": 22,
          "constitution": 16,
          "intelligence": 10,
          "wisdom": 12,
          "charisma": 6
        },
        "caracteristica": "Espalhador de Pragas",
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "22m"
      }
    ]
  },
  "tubar-o": {
    "filtros": [
      "agua"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "M",
        "atributos": {
          "strength": 18,
          "dexterity": 12,
          "constitution": 14,
          "intelligence": 6,
          "wisdom": 10,
          "charisma": 6
        },
        "caracteristica": "Investida",
        "jutsus": {},
        "deslocamento": "12m (Nado)"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "M",
        "atributos": {
          "strength": 20,
          "dexterity": 12,
          "constitution": 16,
          "intelligence": 8,
          "wisdom": 10,
          "charisma": 6
        },
        "caracteristica": "Ataque Múltiplo",
        "jutsus": {
          "D": 2
        },
        "deslocamento": "12m (Nado)"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "M",
        "atributos": {
          "strength": 22,
          "dexterity": 12,
          "constitution": 18,
          "intelligence": 8,
          "wisdom": 12,
          "charisma": 6
        },
        "caracteristica": "Frenesi Sangrento",
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "15m (Nado)"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "G",
        "atributos": {
          "strength": 24,
          "dexterity": 12,
          "constitution": 18,
          "intelligence": 10,
          "wisdom": 12,
          "charisma": 6
        },
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "15m (Nado)"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "E",
        "atributos": {
          "strength": 26,
          "dexterity": 12,
          "constitution": 20,
          "intelligence": 10,
          "wisdom": 12,
          "charisma": 6
        },
        "caracteristica": "Ápice",
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "18m (Nado)"
      }
    ]
  },
  "lesma": {
    "filtros": [
      "medico"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "P",
        "atributos": {
          "strength": 8,
          "dexterity": 6,
          "constitution": 8,
          "intelligence": 16,
          "wisdom": 10,
          "charisma": 10
        },
        "caracteristica": "Corpo Viscoso",
        "jutsus": {},
        "deslocamento": "12m"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "M",
        "atributos": {
          "strength": 10,
          "dexterity": 6,
          "constitution": 12,
          "intelligence": 18,
          "wisdom": 12,
          "charisma": 12
        },
        "caracteristica": "Resistência",
        "jutsus": {
          "D": 2
        },
        "deslocamento": "12m"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "G",
        "atributos": {
          "strength": 14,
          "dexterity": 6,
          "constitution": 14,
          "intelligence": 20,
          "wisdom": 14,
          "charisma": 12
        },
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "15m"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "E",
        "atributos": {
          "strength": 18,
          "dexterity": 8,
          "constitution": 16,
          "intelligence": 24,
          "wisdom": 14,
          "charisma": 14
        },
        "caracteristica": "Imune",
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "15m"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "GG",
        "atributos": {
          "strength": 22,
          "dexterity": 8,
          "constitution": 18,
          "intelligence": 26,
          "wisdom": 16,
          "charisma": 14
        },
        "caracteristica": "Difícil de Matar",
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "18m"
      }
    ]
  },
  "cobra": {
    "filtros": [
      "vento",
      "fogo"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "P",
        "atributos": {
          "strength": 14,
          "dexterity": 14,
          "constitution": 12,
          "intelligence": 6,
          "wisdom": 10,
          "charisma": 6
        },
        "caracteristica": "Constrição",
        "jutsus": {},
        "deslocamento": "9m"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "M",
        "atributos": {
          "strength": 18,
          "dexterity": 14,
          "constitution": 14,
          "intelligence": 8,
          "wisdom": 10,
          "charisma": 6
        },
        "caracteristica": "Venenosa",
        "jutsus": {
          "D": 2
        },
        "deslocamento": "12m"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "G",
        "atributos": {
          "strength": 20,
          "dexterity": 16,
          "constitution": 16,
          "intelligence": 10,
          "wisdom": 12,
          "charisma": 8
        },
        "caracteristica": "Predador",
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "15m"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "E",
        "atributos": {
          "strength": 22,
          "dexterity": 16,
          "constitution": 18,
          "intelligence": 12,
          "wisdom": 12,
          "charisma": 8
        },
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "15m"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "GG",
        "atributos": {
          "strength": 24,
          "dexterity": 16,
          "constitution": 20,
          "intelligence": 12,
          "wisdom": 14,
          "charisma": 10
        },
        "caracteristica": "Ápice",
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "18m"
      }
    ]
  },
  "aranha": {
    "filtros": [
      "veneno"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "P",
        "atributos": {
          "strength": 8,
          "dexterity": 8,
          "constitution": 10,
          "intelligence": 16,
          "wisdom": 12,
          "charisma": 6
        },
        "caracteristica": "Escalada de Aranha",
        "jutsus": {},
        "deslocamento": "9m"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "M",
        "atributos": {
          "strength": 10,
          "dexterity": 8,
          "constitution": 10,
          "intelligence": 18,
          "wisdom": 14,
          "charisma": 8
        },
        "caracteristica": "Venenosa",
        "jutsus": {
          "D": 2
        },
        "deslocamento": "9m"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "M",
        "atributos": {
          "strength": 14,
          "dexterity": 10,
          "constitution": 12,
          "intelligence": 20,
          "wisdom": 16,
          "charisma": 8
        },
        "caracteristica": "Tecelã",
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "12m"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "G",
        "atributos": {
          "strength": 18,
          "dexterity": 10,
          "constitution": 14,
          "intelligence": 22,
          "wisdom": 16,
          "charisma": 10
        },
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "12m"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "E",
        "atributos": {
          "strength": 22,
          "dexterity": 10,
          "constitution": 16,
          "intelligence": 24,
          "wisdom": 16,
          "charisma": 12
        },
        "caracteristica": "Veneno Extremo",
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "12m"
      }
    ]
  },
  "tigre-le-o": {
    "filtros": [
      "fogo"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "P",
        "atributos": {
          "strength": 14,
          "dexterity": 12,
          "constitution": 10,
          "intelligence": 8,
          "wisdom": 10,
          "charisma": 8
        },
        "caracteristica": "Tática de Caça",
        "jutsus": {},
        "deslocamento": "12m"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "M",
        "atributos": {
          "strength": 16,
          "dexterity": 12,
          "constitution": 14,
          "intelligence": 10,
          "wisdom": 12,
          "charisma": 8
        },
        "caracteristica": "Ataque Múltiplo",
        "jutsus": {
          "D": 2
        },
        "deslocamento": "12m"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "M",
        "atributos": {
          "strength": 18,
          "dexterity": 14,
          "constitution": 16,
          "intelligence": 10,
          "wisdom": 12,
          "charisma": 8
        },
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "15m"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "G",
        "atributos": {
          "strength": 20,
          "dexterity": 16,
          "constitution": 18,
          "intelligence": 12,
          "wisdom": 12,
          "charisma": 10
        },
        "caracteristica": "Predador",
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "15m"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "E",
        "atributos": {
          "strength": 22,
          "dexterity": 16,
          "constitution": 20,
          "intelligence": 14,
          "wisdom": 14,
          "charisma": 12
        },
        "caracteristica": "Ápice",
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "18m"
      }
    ]
  },
  "sapo": {
    "filtros": [
      "agua"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "P",
        "atributos": {
          "strength": 10,
          "dexterity": 18,
          "constitution": 10,
          "intelligence": 8,
          "wisdom": 12,
          "charisma": 8
        },
        "caracteristica": "Proficiência em Armas",
        "jutsus": {},
        "deslocamento": "12m"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "M",
        "atributos": {
          "strength": 14,
          "dexterity": 20,
          "constitution": 14,
          "intelligence": 10,
          "wisdom": 14,
          "charisma": 8
        },
        "caracteristica": "Ataque Múltiplo",
        "jutsus": {
          "D": 2
        },
        "deslocamento": "12m"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "G",
        "atributos": {
          "strength": 20,
          "dexterity": 20,
          "constitution": 16,
          "intelligence": 10,
          "wisdom": 16,
          "charisma": 8
        },
        "caracteristica": "Engolir",
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "15m"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "E",
        "atributos": {
          "strength": 24,
          "dexterity": 22,
          "constitution": 16,
          "intelligence": 12,
          "wisdom": 18,
          "charisma": 10
        },
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "15m"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "GG",
        "atributos": {
          "strength": 24,
          "dexterity": 24,
          "constitution": 18,
          "intelligence": 12,
          "wisdom": 18,
          "charisma": 10
        },
        "caracteristica": "Ataque Múltiplo (2)",
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "18m"
      }
    ]
  },
  "tartaruga": {
    "filtros": [
      "agua",
      "terra"
    ],
    "linhas": [
      {
        "rank": "D",
        "nivel": 2,
        "tamanho": "P",
        "atributos": {
          "strength": 12,
          "dexterity": 6,
          "constitution": 16,
          "intelligence": 8,
          "wisdom": 10,
          "charisma": 10
        },
        "caracteristica": "Casco",
        "jutsus": {},
        "deslocamento": "12m"
      },
      {
        "rank": "C",
        "nivel": 4,
        "tamanho": "M",
        "atributos": {
          "strength": 14,
          "dexterity": 8,
          "constitution": 18,
          "intelligence": 10,
          "wisdom": 12,
          "charisma": 10
        },
        "caracteristica": "Resistente",
        "jutsus": {
          "D": 2
        },
        "deslocamento": "12m"
      },
      {
        "rank": "B",
        "nivel": 6,
        "tamanho": "G",
        "atributos": {
          "strength": 18,
          "dexterity": 10,
          "constitution": 20,
          "intelligence": 10,
          "wisdom": 14,
          "charisma": 10
        },
        "jutsus": {
          "D": 2,
          "C": 1
        },
        "deslocamento": "15m"
      },
      {
        "rank": "A",
        "nivel": 8,
        "tamanho": "E",
        "atributos": {
          "strength": 20,
          "dexterity": 10,
          "constitution": 22,
          "intelligence": 12,
          "wisdom": 14,
          "charisma": 12
        },
        "caracteristica": "Impenetrável",
        "jutsus": {
          "C": 2,
          "B": 1
        },
        "deslocamento": "15m"
      },
      {
        "rank": "S",
        "nivel": 10,
        "tamanho": "GG",
        "atributos": {
          "strength": 20,
          "dexterity": 12,
          "constitution": 24,
          "intelligence": 12,
          "wisdom": 16,
          "charisma": 12
        },
        "caracteristica": "Ataque Múltiplo",
        "jutsus": {
          "B": 2,
          "A": 1
        },
        "deslocamento": "18m"
      }
    ]
  }
}
