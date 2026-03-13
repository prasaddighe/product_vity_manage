import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, fromEvent } from 'rxjs';
import { map, filter } from 'rxjs/operators';

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string; // This can be a userId or 'ROOM_GENERAL'
  text: string;
  timestamp: Date;
}

export const ROOM_GENERAL = 'ROOM_GENERAL';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private readonly STORAGE_KEY = 'devpulse_chat_history';
  private messagesSubject = new BehaviorSubject<ChatMessage[]>([]);

  constructor() {
    this.loadMessages();
    this.initStorageListener();
  }

  private initStorageListener(): void {
    // Sync across tabs
    window.addEventListener('storage', (event) => {
      if (event.key === this.STORAGE_KEY) {
        this.loadMessages();
      }
    });
  }

  private loadMessages(): void {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Convert string dates back to Date objects
        const messages = parsed.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }));
        this.messagesSubject.next(messages);
      } catch (e) {
        console.error('Error loading chat history', e);
      }
    }
  }

  private saveMessages(messages: ChatMessage[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(messages));
    this.messagesSubject.next(messages);
  }

  getMessages(user1Id: string, user2Id: string): Observable<ChatMessage[]> {
    return this.messagesSubject.asObservable().pipe(
      map(allMessages => {
        return allMessages
          .filter(m => {
            if (user2Id === ROOM_GENERAL) {
                return m.receiverId === ROOM_GENERAL;
            }
            return (m.senderId === user1Id && m.receiverId === user2Id) ||
                   (m.senderId === user2Id && m.receiverId === user1Id);
          })
          .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
      })
    );
  }

  sendMessage(senderId: string, receiverId: string, text: string): void {
    if (!text.trim()) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      senderId,
      receiverId,
      text: text.trim(),
      timestamp: new Date()
    };

    const currentMessages = this.messagesSubject.value;
    const updatedMessages = [...currentMessages, newMessage];
    
    // Update local state first for instant feedback
    this.messagesSubject.next(updatedMessages);
    // Persist to localStorage
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedMessages));
    
    // Trigger storage event manually for same-window listeners if needed
    // (Though BehaviorSubject handles it in same window)
  }
}
