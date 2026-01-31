
import { Product } from './src/types';

// Curated inventory matching the specific "AlejandraInDesign" collection.
// Images selected to reflect a "boutique" and "handmade" aesthetic.

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    title: 'The Baroque Symphony',
    description: 'A magnificent triple-strand necklace featuring large, lustrous baroque pearls. The organic, irregular shapes of the pearls create a rich texture that rests elegantly against the collarbone.',
    price: 1250,
    category: 'Necklaces',
    imageUrl: 'https://images.unsplash.com/photo-1543294001-f7cd5d7fb516?q=80&w=1200&auto=format&fit=crop',
    materials: ['Baroque Freshwater Pearls', 'Silk Thread', 'Sterling Silver'],
    bespokeOptions: ['16 inch length', '18 inch length', 'Custom Clasp']
  },
  {
    id: '2',
    title: 'Coral Reef Statement',
    description: 'Vibrant, porous sponge coral beads strung in a bold, singular statement piece. The striking orange-red hue captures the essence of the ocean reef.',
    price: 450,
    category: 'Necklaces',
    imageUrl: 'https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=1200&auto=format&fit=crop',
    materials: ['Sponge Coral', 'Knotted Silk'],
    bespokeOptions: ['Gold Vermeil Clasp', 'Silver Clasp']
  },
  {
    id: '3',
    title: 'Emerald Heart Choker',
    description: 'A refined single strand of high-luster white pearls, interrupted by a striking rough-cut green emerald center stone. A perfect balance of classic elegance and raw earth beauty.',
    price: 890,
    category: 'Necklaces',
    imageUrl: 'https://images.unsplash.com/photo-1608042314453-ae338d80c427?q=80&w=1200&auto=format&fit=crop',
    materials: ['Freshwater Pearls', 'Raw Emerald', 'Gold Vermeil'],
    bespokeOptions: ['Standard Length', 'Extension Chain']
  },
  {
    id: '4',
    title: 'Rice Pearl Waterfall',
    description: 'An intricate assembly of multiple strands of tiny rice pearls. The sheer volume of delicate pearls creates a fluid, fabric-like drape that shimmers with every movement.',
    price: 1500,
    category: 'Necklaces',
    imageUrl: 'https://images.unsplash.com/photo-1615655406736-b37c4fabf923?q=80&w=1200&auto=format&fit=crop',
    materials: ['Rice Pearls', '14k Gold Clasp']
  },
  {
    id: '5',
    title: 'Amethyst Twilight',
    description: 'Deep purple amethyst beads strung in a multi-row design. The rich violet tones evoke mystery and luxury, perfect for evening wear.',
    price: 675,
    category: 'Bracelets',
    imageUrl: 'https://images.unsplash.com/photo-1600003014608-c2ccc1570a65?q=80&w=1200&auto=format&fit=crop',
    materials: ['Amethyst', 'Gold Spacers', 'Onyx'],
    bespokeOptions: ['Small (6")', 'Medium (7")', 'Large (8")']
  },
  {
    id: '6',
    title: 'Citrine & Pearl Royalty',
    description: 'A luxurious three-strand pearl choker featuring a massive, emerald-cut Citrine centerpiece set in gold. The warm amber tones of the gem perfectly complement the creamy lustre.',
    price: 2100,
    category: 'Necklaces',
    imageUrl: 'https://images.unsplash.com/photo-1599643478518-17488fbbcd75?q=80&w=1200&auto=format&fit=crop',
    materials: ['Cultured Pearls', 'Citrine', '18k Gold Setting']
  },
  {
    id: '7',
    title: 'Midnight Sapphire Facets',
    description: 'Large, faceted blue gemstones displaying deep indigo hues. The facets catch the light brilliantly, creating a sophisticated look accentuated by diamond-dust spacers.',
    price: 1800,
    category: 'Bracelets',
    imageUrl: 'https://images.unsplash.com/photo-1573408301185-a1d31066d10f?q=80&w=1200&auto=format&fit=crop',
    materials: ['Blue Kyanite', 'Pave Diamond Beads']
  },
  {
    id: '8',
    title: 'Sculpted Gold Hoops',
    description: 'Fluid, organic forms cast in 18k gold. These earrings mimic the movement of molten metal, offering a modern twist on the classic hoop silhouette.',
    price: 950,
    category: 'Earrings',
    imageUrl: 'https://images.unsplash.com/photo-1617038224538-28d493054c0f?q=80&w=1200&auto=format&fit=crop',
    materials: ['18k Yellow Gold', 'Titanium Post'],
    bespokeOptions: ['Yellow Gold', 'Rose Gold', 'White Gold']
  }
];
