export type MediaType =
  | 'Foto recente'
  | 'Foto da obra'
  | 'Imagem do projeto'
  | 'Vídeo';

export interface GalleryItem {
  id: string;
  title: string;
  mediaType: MediaType;
  subject: string;
  category: string;
  imageUrl: string;
  videoUrl?: string;
  fit?: 'cover' | 'contain';
  alt: string;
  description: string;
  date: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface Milestone {
  id: string;
  title: string;
  status: 'completed' | 'in-progress' | 'pending';
  statusLabel: string;
  description: string;
}

export interface Attraction {
  name: string;
  distance: string;
  description: string;
  type: 'historical' | 'nature' | 'practical';
}
