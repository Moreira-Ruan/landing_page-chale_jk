export type MediaType =
  | 'Foto da acomodação'
  | 'Foto recente'
  | 'Foto da obra'
  | 'Imagem do projeto'
  | 'Vídeo';

export type GalleryOrientation = 'horizontal' | 'vertical';

export interface GalleryImageSources {
  small: string;
  medium: string;
  large: string;
}

export interface GalleryItem {
  id: string;
  slug: string;
  title: string;
  mediaType: MediaType;
  subject: string;
  category: string;
  alt: string;
  description: string;
  width: number;
  height: number;
  sources: GalleryImageSources;
  objectPosition: string;
  featured: boolean;
  order: number;
  date: string;
  equivalentSlug?: string;
  videoUrl?: string;
}
