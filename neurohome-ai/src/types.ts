export interface Device {
  id: string;
  name: string;
  type: 'light' | 'fan' | 'bulb' | 'socket' | 'led';
  room: string;
  status: boolean;
  pin: number;
  lastUpdated: number;
}

export interface RoomStats {
  temperature: number;
  humidity: number;
  motionDetected: boolean;
  lastUpdated: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  voiceRegistered: boolean;
  faceRegistered: boolean;
  isAdmin: boolean;
}

export interface VoiceSample {
  userId: string;
  sampleUrl: string;
  timestamp: number;
}
