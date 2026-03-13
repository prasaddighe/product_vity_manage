import { Component, AfterViewInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

declare var lucide: any;

@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './portfolio.component.html',
  styleUrl: './portfolio.component.css'
})
export class PortfolioComponent implements AfterViewInit {
  public authService = inject(AuthService);
  public techStack = [
    { name: 'Angular', icon: 'zap', color: '#dd0031', level: 90 },
    { name: 'TypeScript', icon: 'file-code', color: '#3178c6', level: 95 },
    { name: 'Node.js', icon: 'server', color: '#68a063', level: 85 },
    { name: 'PostgreSQL', icon: 'database', color: '#336791', level: 80 },
    { name: 'Firebase', icon: 'flame', color: '#ffca28', level: 88 },
    { name: 'AWS', icon: 'cloud', color: '#ff9900', level: 75 }
  ];

  public projects = [
    {
      title: 'DevPulse-OS UI',
      description: 'A powerful productivity tracker with real-time analytics and team collaboration features.',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800',
      tags: ['Angular', 'RxJS', 'CSS3']
    },
    {
      title: 'Canvas Visualization',
      description: 'High-performance sprint board with visual task flow and drag-and-drop capabilities.',
      image: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=80&w=800',
      tags: ['TS', 'Konva', 'Canvas']
    },
    {
      title: 'Real-time Chat Engine',
      description: 'Secure, encrypted messaging platform for developer teams with status tracking.',
      image: 'https://images.unsplash.com/photo-1611746872915-64382b5c76da?auto=format&fit=crop&q=80&w=800',
      tags: ['Socket.io', 'Auth', 'Node.js']
    }
  ];

  ngAfterViewInit() {
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }
}
