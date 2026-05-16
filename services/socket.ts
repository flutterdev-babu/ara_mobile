/**
 * Socket.IO service for real-time events
 * Converted from Flutter: lib/services/socket_service.dart
 */

import { io, Socket } from 'socket.io-client';
import { URLEndPoints } from '../constants/urls';
import * as Storage from './storage';

type EventCallback = (data: Record<string, any>) => void;

class SocketService {
  private static instance: SocketService;
  private socket: Socket | null = null;
  private isConnected = false;
  private isIntentionalDisconnect = false;

  // Track state for seamless reconnection
  private shouldBeOnline = false;
  private activeRideId: string | null = null;

  // Callback listeners (Arrays to support multiple listeners)
  private listeners: Record<string, EventCallback[]> = {
    onNewRideRequest: [],
    onRideCreated: [],
    onRideAccepted: [],
    onRideAssigned: [],
    onRideArrived: [],
    onRideStarted: [],
    onRideCompleted: [],
    onRideCancelled: [],
    onRideUserCancelled: [],
    onPartnerLocation: [],
  };

  private constructor() {}

  public addListener(event: keyof typeof this.listeners, callback: EventCallback): void {
    if (!this.listeners[event].includes(callback)) {
      this.listeners[event].push(callback);
    }
  }

  public removeListener(event: keyof typeof this.listeners, callback: EventCallback): void {
    this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
  }

  private notify(event: keyof typeof this.listeners, data: any): void {
    const parsed = typeof data === 'string' ? JSON.parse(data) : data;
    this.listeners[event].forEach(cb => cb(parsed));
  }

  static getInstance(): SocketService {
    if (!SocketService.instance) {
      SocketService.instance = new SocketService();
    }
    return SocketService.instance;
  }

  getIsConnected(): boolean {
    return this.isConnected;
  }

  async init(): Promise<void> {
    if (this.isConnected && this.socket) return;

    const token = await Storage.getAuthToken();
    if (!token) {
      console.log('Cannot initialize socket: No auth token');
      return;
    }

    try {
      const baseUrl = URLEndPoints.baseUrl.replace('/api', '');

      this.socket = io(baseUrl, {
        path: '/socket.io/',
        transports: ['websocket'],
        autoConnect: false,
        reconnection: true,
        reconnectionAttempts: 100,
        reconnectionDelay: 2000,
        reconnectionDelayMax: 10000,
        auth: { token },
      });

      this.socket.on('connect', () => {
        console.log('✅ Socket connected successfully');
        this.isConnected = true;
        this.isIntentionalDisconnect = false;

        // Replay state seamlessly
        if (this.shouldBeOnline) {
          this.socket?.emit('partner:online');
        }
        if (this.activeRideId) {
          this.socket?.emit('ride:join', this.activeRideId);
        }
      });

      this.socket.on('disconnect', () => {
        console.log('Socket disconnected');
        this.isConnected = false;

        if (!this.isIntentionalDisconnect) {
          console.log('Unintentional disconnect occurred. Reconnecting...');
        }
      });

      this.socket.on('connect_error', (err: Error) => {
        console.log('Socket error:', err.message);
      });

      // Listen for ride events
      this.socket.on('ride:created', (data: any) => this.notify('onRideCreated', data));
      this.socket.on('ride:accepted', (data: any) => this.notify('onRideAccepted', data));
      this.socket.on('ride:new_request', (data: any) => this.notify('onNewRideRequest', data));
      this.socket.on('ride:assigned', (data: any) => this.notify('onRideAssigned', data));
      this.socket.on('ride:arrived', (data: any) => this.notify('onRideArrived', data));
      this.socket.on('ride:started', (data: any) => this.notify('onRideStarted', data));
      this.socket.on('ride:user_cancelled', (data: any) => this.notify('onRideUserCancelled', data));
      this.socket.on('ride:cancelled', (data: any) => this.notify('onRideCancelled', data));
      this.socket.on('ride:completed', (data: any) => this.notify('onRideCompleted', data));
      this.socket.on('partner:location', (data: any) => this.notify('onPartnerLocation', data));

      this.socket.connect();
    } catch (e) {
      console.error('Socket initialization error:', e);
    }
  }

  // ============ EMITTERS ============

  emitPartnerOnline(): void {
    this.shouldBeOnline = true;
    if (this.isConnected && this.socket) {
      console.log('Emit Socket: partner:online');
      this.socket.emit('partner:online');
    }
  }

  emitPartnerOffline(): void {
    this.shouldBeOnline = false;
    if (this.isConnected && this.socket) {
      console.log('Emit Socket: partner:offline');
      this.socket.emit('partner:offline');
    }
  }

  emitLocationUpdate(lat: number, lng: number, rideId?: string): void {
    if (this.isConnected && this.socket) {
      const payload: Record<string, any> = { lat, lng };
      if (rideId) payload.rideId = rideId;
      this.socket.emit('location:update', payload);
    }
  }

  emitRideJoin(rideId: string): void {
    this.activeRideId = rideId;
    if (this.isConnected && this.socket) {
      console.log(`Emit Socket: ride:join (${rideId})`);
      this.socket.emit('ride:join', rideId);
    }
  }

  emitRideLeave(rideId: string): void {
    if (this.activeRideId === rideId) this.activeRideId = null;
    if (this.isConnected && this.socket) {
      console.log(`Emit Socket: ride:leave (${rideId})`);
      this.socket.emit('ride:leave', rideId);
    }
  }

  disconnect(): void {
    this.isIntentionalDisconnect = true;
    this.shouldBeOnline = false;
    this.activeRideId = null;

    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.isConnected = false;
  }
}

export default SocketService;
