export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string | ContentPart[];
}

export type ContentPart = TextPart | ImagePart;

export interface TextPart {
  type: 'text';
  text: string;
}

export interface ImagePart {
  type: 'image_url';
  image_url: { url: string };
}

export interface ApiConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}
