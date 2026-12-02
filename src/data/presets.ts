import type { Category, Severity } from '@/lib/domain';

export type Preset = {
  id: string;
  version: number;
  categories: Category[];
  defaultSeverity: Severity;
  terms: string[];
  excludeTerms?: string[];
  tags: string[];
  userDefinedTerms?: boolean;
};

export const presets: Preset[] = [
  {
    id: 'gluten',
    version: 1,
    categories: ['food'],
    defaultSeverity: 'avoid',
    terms: [
      'buğday', 'arpa', 'çavdar', 'yulaf', 'malt', 'irmik', 'bulgur', 'kuskus', 'gluten', 'glüten',
      'wheat', 'barley', 'rye', 'oats', 'oat', 'semolina', 'spelt', 'couscous',
    ],
    excludeTerms: [
      'maltodekstrin', 'maltodextrin', 'maltitol', 'maltoz', 'maltose',
      'glutensiz', 'glütensiz', 'gluten free', 'gluten-free', 'glutenfree', 'without gluten',
    ],
    tags: ['en:gluten', 'en:wheat', 'en:barley', 'en:rye', 'en:oats', 'en:spelt'],
  },
  {
    id: 'high-iodine',
    version: 1,
    categories: ['food'],
    defaultSeverity: 'caution',
    terms: [
      'deniz yosunu', 'yosun', 'kelp', 'kombu', 'wakame', 'nori', 'iyotlu tuz', 'iyot',
      'seaweed', 'iodized salt', 'iodised salt', 'iodine', 'potassium iodide', 'potasyum iyodür',
    ],
    tags: ['en:seaweed', 'en:kelp', 'en:iodised-salt'],
  },
  {
    id: 'soy',
    version: 1,
    categories: ['food'],
    defaultSeverity: 'caution',
    terms: ['soya', 'soya lesitini', 'soya fasulyesi', 'soy', 'soy lecithin', 'soybean', 'soybeans', 'edamame', 'tofu'],
    excludeTerms: ['soyasız', 'soy free', 'soy-free', 'soya free'],
    tags: ['en:soybeans', 'en:soya-lecithin', 'en:soy-lecithin'],
  },
  {
    id: 'lactose',
    version: 1,
    categories: ['food'],
    defaultSeverity: 'avoid',
    terms: [
      'süt', 'laktoz', 'peynir altı suyu', 'peyniraltı suyu', 'süt tozu', 'krema', 'tereyağı',
      'milk', 'lactose', 'whey', 'milk powder', 'cream', 'butter',
    ],
    excludeTerms: [
      'hindistan cevizi sütü', 'badem sütü', 'yulaf sütü', 'soya sütü', 'coconut milk', 'almond milk', 'oat milk',
      'soy milk', 'cocoa butter', 'shea butter', 'peanut butter', 'fıstık ezmesi', 'laktozsuz', 'sütsüz',
      'lactose free', 'lactose-free', 'milk free', 'dairy free',
    ],
    tags: ['en:milk', 'en:lactose', 'en:whey'],
  },
  {
    id: 'additives-custom',
    version: 1,
    categories: ['food'],
    defaultSeverity: 'caution',
    terms: [],
    tags: [],
    userDefinedTerms: true,
  },
  {
    id: 'paraben',
    version: 1,
    categories: ['beauty', 'household'],
    defaultSeverity: 'caution',
    terms: ['paraben', 'methylparaben', 'ethylparaben', 'propylparaben', 'butylparaben', 'isobutylparaben', 'metilparaben', 'propilparaben'],
    tags: [],
  },
  {
    id: 'phthalate',
    version: 1,
    categories: ['beauty', 'household'],
    defaultSeverity: 'caution',
    terms: ['ftalat', 'phthalate', 'diethyl phthalate', 'dibutyl phthalate', 'DEP', 'DBP', 'DEHP'],
    tags: [],
  },
  {
    id: 'triclosan',
    version: 1,
    categories: ['beauty', 'household'],
    defaultSeverity: 'caution',
    terms: ['triklosan', 'triclosan', 'triclocarban', 'triklokarban'],
    tags: [],
  },
  {
    id: 'fragrance',
    version: 1,
    categories: ['beauty', 'household'],
    defaultSeverity: 'caution',
    terms: ['parfüm', 'koku', 'esans', 'parfum', 'fragrance', 'aroma', 'perfume'],
    excludeTerms: ['parfümsüz', 'kokusuz', 'fragrance free', 'fragrance-free', 'parfum free', 'perfume free', 'unscented'],
    tags: [],
  },
  {
    id: 'synthetic-fibers',
    version: 1,
    categories: ['clothing'],
    defaultSeverity: 'caution',
    terms: [
      'polyester', 'polyamid', 'naylon', 'akrilik', 'elastan', 'poliester', 'poliamid',
      'nylon', 'polyamide', 'acrylic', 'elastane', 'spandex', 'lycra',
    ],
    tags: [],
  },
  {
    id: 'wool',
    version: 1,
    categories: ['clothing'],
    defaultSeverity: 'caution',
    terms: ['yün', 'merinos', 'kaşmir', 'tiftik', 'wool', 'merino', 'cashmere', 'mohair', 'lambswool'],
    tags: [],
  },
  {
    id: 'treated-fabric',
    version: 1,
    categories: ['clothing'],
    defaultSeverity: 'caution',
    terms: [
      'su itici', 'leke tutmaz', 'ütü gerektirmez', 'kırışmaz',
      'water repellent', 'water-repellent', 'stain resistant', 'stain-resistant', 'wrinkle-free', 'wrinkle free',
      'easy care', 'non-iron', 'non iron',
    ],
    tags: [],
  },
];

export function findPreset(id: string): Preset | undefined {
  return presets.find((preset) => preset.id === id);
}

export const ADDITIVES_PRESET_ID = 'additives-custom';
