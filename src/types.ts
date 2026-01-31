
export interface Product {
  id: string;
  title: string;
  description: string;
  price: number | string;
  category: string;
  imageUrl: string;
  materials: string[];
  stylingTip?: string;
  bespokeOptions?: string[];
  // Thunderstrike extensions
  visual_tags?: string[];
  era_context?: string;
  aesthetic_score?: number;
}

export interface GeneratedProductData {
  title?: string;
  description?: string;
  priceEstimate?: number;
  materials?: string[];
  category?: string;
  socialCaption?: string;
  hashtags?: string[];
  stylingTip?: string;
}

export interface ArmoryIntel {
  id: string;
  filename: string;
  path: string;
  visual_tags: string[];
  materials_detected: string[];
  era_context: string;
  aesthetic_score: number;
  description: string;
}

export enum ViewState {
  HOME = 'HOME',
  SHOP = 'SHOP',
  ABOUT = 'ABOUT',
  ADMIN_CURATOR = 'ADMIN_CURATOR'
}
