export interface Location {
  latitude: number;
  longitude: number;
}

export interface Mechanic {
  id: string;
  name: string;
  phone: string;
  skills: string[];
  location: Location;
  verified: boolean;
  available?: boolean;
  rating?: number;
}

export interface Job {
  id: string;
  userId: string;
  mechanicId?: string;
  location: Location;
  description: string;
  status: 'pending' | 'assigned' | 'in-progress' | 'completed' | 'cancelled';
  amount: number;
  paymentStatus: 'pending' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
}

export type RootStackParamList = {
  Map: undefined;
  MechanicProfile: undefined;
};