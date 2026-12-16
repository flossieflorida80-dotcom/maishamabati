/**
 * Single source of truth for products and prices.
 * Update prices here — the storefront, cart, checkout, server-side order
 * calculation, emails and invoices all read from this file.
 */

export type Gauge = 28 | 30
export type Unit = 'meter' | 'piece' | 'pack' | 'length'
export type ProfileKey = 'box' | 'corrugated' | 'versatile' | 'tile' | 'roman' | 'zee' | 'flat' | 'ridge' | 'valley'

export const COLOURS = {
  Red: '#9B2A20',
  Blue: '#1F4C86',
  Green: '#2D5B3B',
  Brown: '#573726',
  Grey: '#6A6F74',
  Black: '#1B1C1E',
  Galvanized: '#B7BCBF',
  Aluzinc: '#CACCC7',
} as const
export type Colour = keyof typeof COLOURS

export const CATEGORIES = [
  { key: 'roofing-sheets', name: 'Roofing Sheets', blurb: 'Box, corrugated and versatile profiles cut to your length.' },
  { key: 'tile-profiles', name: 'Tile Profiles', blurb: 'Roman, Euro and Zee tiles for refined residential roofs.' },
  { key: 'plain-sheets', name: 'Plain & Alu-Zinc', blurb: 'Flat galvanized and Alu-Zinc steel for fabrication.' },
  { key: 'ridges-accessories', name: 'Ridges & Accessories', blurb: 'Ridges, valley trays and flashings to finish the roof.' },
  { key: 'fasteners', name: 'Nails, Screws & Washers', blurb: 'Fixings that keep every sheet secure and watertight.' },
  { key: 'rainwater', name: 'Rainwater & Gutters', blurb: 'Gutter systems for rainwater harvesting and drainage.' },
] as const
export type CategoryKey = (typeof CATEGORIES)[number]['key']

export const UNIT_LABEL: Record<Unit, string> = {
  meter: 'per meter',
  piece: 'per piece',
  pack: 'per pack',
  length: 'per length',
}

export interface Product {
  slug: string
  name: string
  category: CategoryKey
  profile?: ProfileKey
  description: string
  details: string
  image: string
  colours: Colour[]
  gauges: Gauge[]
  unit: Unit
  /** Price per unit by gauge. `null` means pricing is confirmed on request. */
  prices: Partial<Record<Gauge, number>> | null
  /** Sheet products sold per meter need a required length. */
  requiresLength: boolean
  applications: string[]
  popularity: number
  featured?: boolean
}

const ALL_FIVE: Colour[] = ['Red', 'Blue', 'Green', 'Brown', 'Grey']

export const PRODUCTS: Product[] = [
  {
    slug: 'box-profile-mabati',
    name: 'Box Profile Mabati',
    category: 'roofing-sheets',
    profile: 'box',
    description: 'Modern box profile roofing sheets with excellent durability.',
    details:
      'Crisp trapezoidal ribs give box profile sheets a clean, contemporary line and strong water run-off. A dependable choice for modern homes, commercial blocks and boundary walls.',
    image: '/images/products/box-profile.png',
    colours: ALL_FIVE,
    gauges: [28, 30],
    unit: 'meter',
    prices: { 28: 550, 30: 440 },
    requiresLength: true,
    applications: ['Modern homes', 'Commercial buildings', 'Walling & fencing'],
    popularity: 98,
    featured: true,
  },
  {
    slug: 'corrugated-mabati',
    name: 'Corrugated Mabati',
    category: 'roofing-sheets',
    profile: 'corrugated',
    description: 'Classic corrugated design for traditional and modern buildings.',
    details:
      'The time-tested wave profile trusted across Kenya. Easy to install, efficient to transport and suitable for homes, farm structures, schools and churches.',
    image: '/images/products/corrugated.png',
    colours: ['Red', 'Blue', 'Green', 'Brown', 'Grey', 'Black'],
    gauges: [28, 30],
    unit: 'meter',
    prices: { 28: 470, 30: 400 },
    requiresLength: true,
    applications: ['Residential', 'Farm structures', 'Schools & churches'],
    popularity: 95,
    featured: true,
  },
  {
    slug: 'versatile-mabati',
    name: 'Versatile Mabati',
    category: 'roofing-sheets',
    profile: 'versatile',
    description: 'Versatile mabati for flexible roofing solutions.',
    details:
      'A wide-rib profile that adapts to a broad range of roof designs and pitches — a flexible all-rounder for residential and light commercial projects.',
    image: '/images/products/versatile.png',
    colours: ALL_FIVE,
    gauges: [28, 30],
    unit: 'meter',
    prices: { 28: 680, 30: 560 },
    requiresLength: true,
    applications: ['Residential', 'Light commercial', 'Extensions'],
    popularity: 80,
  },
  {
    slug: 'romantile',
    name: 'Romantile',
    category: 'tile-profiles',
    profile: 'roman',
    description: 'Roman tile profile for elegant residential roofing.',
    details:
      'Rounded, stepped tile modules recreate the warmth of a clay roof in lightweight steel — a refined finish for maisonettes, bungalows and villas.',
    image: '/images/products/romantile.png',
    colours: ['Red', 'Brown', 'Grey', 'Black'],
    gauges: [28, 30],
    unit: 'meter',
    prices: { 28: 650, 30: 555 },
    requiresLength: true,
    applications: ['Maisonettes', 'Bungalows', 'Villas'],
    popularity: 92,
    featured: true,
  },
  {
    slug: 'euro-tile',
    name: 'Euro Tile',
    category: 'tile-profiles',
    profile: 'tile',
    description: 'Euro tile profile with modern aesthetic appeal.',
    details:
      'Clean, squared tile steps for a contemporary look. Euro tile pairs well with modern façades, large glazing and minimalist architecture.',
    image: '/images/products/euro-tile.png',
    colours: ['Red', 'Brown', 'Grey', 'Green'],
    gauges: [28, 30],
    unit: 'meter',
    prices: { 28: 630, 30: 550 },
    requiresLength: true,
    applications: ['Contemporary homes', 'Townhouses', 'Gated estates'],
    popularity: 86,
    featured: true,
  },
  {
    slug: 'zee-tile-mabati',
    name: 'Zee Tile Mabati',
    category: 'tile-profiles',
    profile: 'zee',
    description: 'Zee tile profile for premium roofing solutions.',
    details:
      'Sharp, angular tile steps cast bold shadow lines across the roof for a premium, architectural finish.',
    image: '/images/products/zee-tile.png',
    colours: ['Red', 'Brown', 'Grey'],
    gauges: [28, 30],
    unit: 'meter',
    prices: { 28: 600, 30: 530 },
    requiresLength: true,
    applications: ['Premium residences', 'Hospitality', 'Showpiece roofs'],
    popularity: 78,
  },
  {
    slug: 'dumuzaz-mabati',
    name: 'Dumuzaz Mabati',
    category: 'roofing-sheets',
    profile: 'corrugated',
    description: 'Dumuzaz mabati for cost-effective roofing.',
    details:
      'An economical colour-coated sheet for budget-conscious builds, outbuildings, stores and temporary structures.',
    image: '/images/products/dumuzaz.png',
    colours: ALL_FIVE,
    gauges: [30],
    unit: 'meter',
    prices: { 30: 320 },
    requiresLength: true,
    applications: ['Budget builds', 'Stores & outbuildings', 'Temporary structures'],
    popularity: 84,
  },
  {
    slug: 'plain-sheet',
    name: 'Plain Sheet',
    category: 'plain-sheets',
    profile: 'flat',
    description: 'Versatile plain sheets for various applications.',
    details:
      'Flat galvanized or Alu-Zinc steel sheets for fabrication, flashings, gutters, cladding, ducting and custom metalwork.',
    image: '/images/products/plain-sheet.png',
    colours: ['Galvanized', 'Aluzinc'],
    gauges: [28, 30],
    unit: 'meter',
    prices: { 28: 450, 30: 380 },
    requiresLength: true,
    applications: ['Fabrication', 'Flashings & trims', 'Cladding'],
    popularity: 70,
  },
  {
    slug: 'flat-ridges',
    name: 'Flat Ridges',
    category: 'ridges-accessories',
    profile: 'ridge',
    description: 'Flat ridges for seamless roof finishing.',
    details:
      'Colour-matched flat ridge caps seal the roof apex against wind and rain for a neat, continuous finish.',
    image: '/images/products/flat-ridge.png',
    colours: ALL_FIVE,
    gauges: [28, 30],
    unit: 'piece',
    prices: { 28: 450, 30: 450 },
    requiresLength: false,
    applications: ['Box & corrugated roofs', 'Roof apex sealing'],
    popularity: 76,
  },
  {
    slug: 'glazed-ridges',
    name: 'Glazed Ridges',
    category: 'ridges-accessories',
    profile: 'ridge',
    description: 'Glazed ridges matching tile profiles.',
    details:
      'Rounded, tile-matching ridges designed to complement Romantile, Euro and Zee tile roofs.',
    image: '/images/products/glazed-ridge.png',
    colours: ['Red', 'Brown', 'Grey'],
    gauges: [28, 30],
    unit: 'piece',
    prices: { 28: 400, 30: 400 },
    requiresLength: false,
    applications: ['Tile profile roofs', 'Hip & apex finishing'],
    popularity: 72,
  },
  {
    slug: 'valley-trays',
    name: 'Valley Trays',
    category: 'ridges-accessories',
    profile: 'valley',
    description: 'Valley trays for effective water drainage.',
    details:
      'Folded valley trays channel rainwater where two roof slopes meet, protecting the most vulnerable lines of your roof.',
    image: '/images/products/valley-tray.png',
    colours: ALL_FIVE,
    gauges: [28, 30],
    unit: 'piece',
    prices: { 28: 400, 30: 400 },
    requiresLength: false,
    applications: ['Roof valleys', 'Multi-slope roofs'],
    popularity: 68,
  },

  // Broader Maisha Mabati range — priced on request.
  {
    slug: 'maisha-colour-11-3-profile',
    name: 'Maisha Colour 11/3 Profile',
    category: 'roofing-sheets',
    profile: 'corrugated',
    description: 'Colour-coated 11/3 corrugated profile from the Maisha Mabati range.',
    details:
      'The classic 11/3 corrugation in a high-gloss colour finish. Our sales team will confirm available colours, gauges and pricing for your project.',
    image: '/images/products/corrugated.png',
    colours: ALL_FIVE,
    gauges: [28, 30],
    unit: 'meter',
    prices: { 28: 850, 30: 850 },
    requiresLength: true,
    applications: ['Residential', 'Institutional'],
    popularity: 60,
  },
  {
    slug: 'maisha-alu-zinc-11-3',
    name: 'Maisha Alu-Zinc Mabati 11/3',
    category: 'plain-sheets',
    profile: 'corrugated',
    description: 'Alu-Zinc coated 11/3 corrugated sheets for corrosion resistance.',
    details:
      'Aluminium-zinc coated steel in the 11/3 profile — a bright, reflective finish widely used for industrial, agricultural and coastal projects. Pricing on request.',
    image: '/images/products/alu-zinc.png',
    colours: ['Aluzinc'],
    gauges: [28, 30],
    unit: 'meter',
    prices: { 28: 750, 30: 750 },
    requiresLength: true,
    applications: ['Warehouses', 'Agricultural', 'Industrial cladding'],
    popularity: 64,
  },
  {
    slug: 'maisha-premium-tile',
    name: 'Maisha Premium Tile',
    category: 'tile-profiles',
    profile: 'tile',
    description: 'Premium tile profile from the Maisha Mabati range.',
    details:
      'A premium tile profile for high-end residential projects. Contact our sales team for available colours, gauges and pricing.',
    image: '/images/products/euro-tile.png',
    colours: ['Red', 'Brown', 'Grey', 'Green'],
    gauges: [28, 30],
    unit: 'meter',
    prices: { 28: 950, 30: 950 },
    requiresLength: true,
    applications: ['Premium residences'],
    popularity: 58,
  },
  {
    slug: 'stone-coated-roofing',
    name: 'Stone-Coated Roofing Tiles',
    category: 'tile-profiles',
    profile: 'tile',
    description: 'Stone-chip coated steel tiles for a textured, premium roof.',
    details:
      'Steel tiles finished with a granular stone coating for a textured look and quieter roof. Availability, finishes and pricing are confirmed on request.',
    image: '/images/products/stone-coated.png',
    colours: ['Red', 'Brown', 'Grey', 'Black'],
    gauges: [28, 30],
    unit: 'piece',
    prices: { 28: 800, 30: 800 },
    requiresLength: false,
    applications: ['Luxury homes', 'Hospitality'],
    popularity: 55,
  },
  {
    slug: 'roof-flashings',
    name: 'Flashings & Barge Boards',
    category: 'ridges-accessories',
    profile: 'flat',
    description: 'Folded trims for edges, walls and roof junctions.',
    details:
      'Colour-coated flashings and barge boards seal roof edges, wall abutments and junctions. Tell us the profile and lengths you need for a quote.',
    image: '/images/products/flashings.png',
    colours: ALL_FIVE,
    gauges: [28, 30],
    unit: 'piece',
    prices: { 28: 880, 30: 880 },
    requiresLength: false,
    applications: ['Roof edges', 'Wall abutments'],
    popularity: 50,
  },
  {
    slug: 'roofing-nails',
    name: 'Roofing Nails',
    category: 'fasteners',
    description: 'Umbrella-head roofing nails for timber-framed roofs.',
    details:
      'Galvanized roofing nails for fixing sheets to timber purlins. Pack sizes and pricing confirmed by our sales team.',
    image: '/images/products/fasteners.png',
    colours: ['Galvanized'],
    gauges: [28, 30],
    unit: 'pack',
    prices: { 28: 350, 30: 350 },
    requiresLength: false,
    applications: ['Timber purlins'],
    popularity: 62,
  },
  {
    slug: 'roofing-screws-washers',
    name: 'Roofing Screws & Washers',
    category: 'fasteners',
    description: 'Self-drilling screws with sealing washers for steel purlins.',
    details:
      'Self-drilling roofing screws with sealing washers for a watertight fix on steel or timber. Sizes and pricing confirmed on request.',
    image: '/images/products/fasteners.png',
    colours: ['Galvanized'],
    gauges: [28, 30],
    unit: 'pack',
    prices: { 28: 980, 30: 980 },
    requiresLength: false,
    applications: ['Steel purlins', 'Timber purlins'],
    popularity: 61,
  },
  {
    slug: 'rainwater-gutter-system',
    name: 'Rainwater Gutter System',
    category: 'rainwater',
    description: 'Gutters, downpipes and fittings for rainwater harvesting.',
    details:
      'Steel gutters, downpipes, brackets and fittings that collect and direct rainwater to your tanks. Send your roof perimeter for a quote.',
    image: '/images/products/gutters.png',
    colours: ALL_FIVE,
    gauges: [28, 30],
    unit: 'length',
    prices: { 28: 1350, 30: 1350 },
    requiresLength: false,
    applications: ['Rainwater harvesting', 'Drainage'],
    popularity: 57,
  },
]

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug)
}

export function isPriced(product: Product) {
  return product.prices !== null
}

export function priceRange(product: Product) {
  if (!product.prices) return null
  const values = Object.values(product.prices).filter((v): v is number => typeof v === 'number')
  return { min: Math.min(...values), max: Math.max(...values) }
}

export function categoryName(key: CategoryKey) {
  return CATEGORIES.find((c) => c.key === key)?.name ?? key
}

export function relatedProducts(product: Product, limit = 4) {
  return PRODUCTS.filter((p) => p.slug !== product.slug && p.category === product.category)
    .concat(PRODUCTS.filter((p) => p.slug !== product.slug && p.category !== product.category && p.featured))
    .slice(0, limit)
}
