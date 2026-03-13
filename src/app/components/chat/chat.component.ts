import { Component, OnInit, AfterViewInit, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TeamService, TeamMember } from '../../services/team.service';
import { AuthService } from '../../services/auth.service';
import { ChatService, ChatMessage, ROOM_GENERAL } from '../../services/chat.service';
import { Observable, Subscription } from 'rxjs';
import { map } from 'rxjs/operators';

declare var lucide: any;

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('chatInput') private chatInput!: ElementRef;
  
  private _scrollContainer!: ElementRef;
  @ViewChild('scrollContainer') set scrollContainer(content: ElementRef) {
    if (content) {
      this._scrollContainer = content;
      this.scrollToBottom();
    }
  }
  
  public members$: Observable<TeamMember[]>;
  public filteredMembers$: Observable<TeamMember[]> | null = null;
  public selectedMember: TeamMember | null = null;
  public newMessage: string = '';
  public chatMessages: ChatMessage[] = [];
  
  public currentUserId: string = '';
  public readonly roomGeneralId = ROOM_GENERAL;
  private chatSubscription: Subscription | null = null;
  private authSubscription: Subscription | null = null;

  constructor(
    private teamService: TeamService,
    private authService: AuthService,
    private chatService: ChatService
  ) {
    this.members$ = this.teamService.members$;
  }

  ngOnInit(): void {
    // Get current user ID
    this.authSubscription = this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.currentUserId = user.id?.toString() || user.username;
        // Filter out current user from team list
        this.filteredMembers$ = this.members$.pipe(
          map(members => members.filter(m => m.id !== this.currentUserId))
        );
      }
    });
  }

  ngOnDestroy(): void {
    if (this.chatSubscription) this.chatSubscription.unsubscribe();
    if (this.authSubscription) this.authSubscription.unsubscribe();
  }

  ngAfterViewInit(): void {
    this.refreshIcons();
    // Default to General Channel
    setTimeout(() => this.selectGeneralChannel(), 100);
  }

  public selectGeneralChannel(): void {
    const generalRoom: any = {
      id: ROOM_GENERAL,
      name: 'General Channel',
      role: 'Global Discussion',
      status: 'Online',
      avatar: 'GC'
    };
    this.selectMember(generalRoom);
  }

  selectMember(member: TeamMember): void {
    this.selectedMember = member;
    
    // Unsubscribe from previous chat
    if (this.chatSubscription) {
      this.chatSubscription.unsubscribe();
    }

    // Subscribe to messages between current user and selected member
    this.chatSubscription = this.chatService
      .getMessages(this.currentUserId, member.id)
      .subscribe({
        next: (messages) => {
          this.chatMessages = messages;
          setTimeout(() => this.scrollToBottom(), 50);
        },
        error: (err) => console.error('Chat sub error:', err)
      });
    
    this.refreshIcons();
    setTimeout(() => {
        if (this.chatInput) this.chatInput.nativeElement.focus();
    }, 100);
  }

  sendMessage(): void {
    if (!this.newMessage.trim() || !this.selectedMember || !this.currentUserId) return;

    this.chatService.sendMessage(
      this.currentUserId,
      this.selectedMember.id,
      this.newMessage
    );

    this.newMessage = '';
    this.refreshIcons();
  }

  private scrollToBottom(): void {
    try {
      if (this._scrollContainer) {
        this._scrollContainer.nativeElement.scrollTop = this._scrollContainer.nativeElement.scrollHeight;
      }
    } catch(err) {}
  }

  private refreshIcons(): void {
    setTimeout(() => {
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
    }, 100);
  }
}
