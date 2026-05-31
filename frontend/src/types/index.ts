export interface Agent {
  id: string;
  name: string;
  title: string;
  personality: string;
  systemPrompt: string;
  avatarConfig: AvatarConfig;
  avatarImage?: string;
  color: string; // accent color for UI
  speakingStyle: string; // short description shown in UI
}

export interface AvatarConfig {
  skinTone: string;
  hairColor: string;
  hairStyle: 'short' | 'long' | 'spiky' | 'bun' | 'bald' | 'curly';
  eyeColor: string;
  outfitColor: string;
  outfitType: 'casual' | 'formal' | 'uniform' | 'hoodie' | 'robe';
  accessory: 'none' | 'glasses' | 'hat' | 'headphones' | 'crown' | 'cap';
  accessoryColor?: string;
  blushColor?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'agent' | 'summary';
  agentId?: string;
  agentName?: string;
  content: string;
  timestamp: number;
}

export type AppPhase = 'selection' | 'chat';
