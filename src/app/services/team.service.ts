import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService, User } from './auth.service';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  status: 'Focused' | 'In Meeting' | 'Idle' | 'Offline';
  focusScore: number;
  lastActive: string;
  avatar: string;
}

@Injectable({
  providedIn: 'root'
})
export class TeamService {
  private initialMembers: TeamMember[] = [
    { id: '1', name: 'Prasad Dighe', role: 'Full Stack Developer', status: 'Focused', focusScore: 94, lastActive: 'Now', avatar: 'PD' },
    { id: '2', name: 'Snehal Patil', role: 'Backend Lead', status: 'In Meeting', focusScore: 82, lastActive: '5m ago', avatar: 'SP' },
    { id: '3', name: 'Rahul Shinde', role: 'UI/UX Designer', status: 'Idle', focusScore: 45, lastActive: '12m ago', avatar: 'RS' },
    { id: '4', name: 'Vikram Singh', role: 'DevOps Engineer', status: 'Focused', focusScore: 88, lastActive: 'Now', avatar: 'VS' },
    { id: '5', name: 'Anjali Rao', role: 'QA Engineer', status: 'Offline', focusScore: 0, lastActive: '2h ago', avatar: 'AR' }
  ];

  private members = new BehaviorSubject<TeamMember[]>(this.initialMembers);
  public members$: Observable<TeamMember[]> = this.members.asObservable();

  constructor(private authService: AuthService) {
    // Listen for new users logging in and add them to the team list if they aren't there
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.addMemberFromUser(user);
      }
    });
  }

  private addMemberFromUser(user: User): void {
    const currentList = this.members.value;
    const userId = user.id?.toString() || user.username;
    
    if (!currentList.find(m => m.id === userId)) {
      const newMember: TeamMember = {
        id: userId,
        name: user.fullName || user.username,
        role: user.role === 'Admin' ? 'System Administrator' : 'Team Member',
        status: 'Focused',
        focusScore: 100,
        lastActive: 'Now',
        avatar: (user.fullName || user.username).substring(0, 2).toUpperCase()
      };
      
      const newList = [...currentList, newMember];
      this.members.next(newList);
      // Optional: Save to localStorage to persist added users across sessions
      localStorage.setItem('devpulse_dynamic_members', JSON.stringify(newList));
    }
  }

  // Load persisted dynamic members if any
  public loadPersistedMembers(): void {
    const saved = localStorage.getItem('devpulse_dynamic_members');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this.members.next(parsed);
      } catch (e) {}
    }
  }
}
