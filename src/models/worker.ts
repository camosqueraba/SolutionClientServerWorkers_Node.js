export interface Worker {
  id: string;
  socketId: string;
  supportedTypes: string[];
  available: boolean;
}