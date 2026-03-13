import { Component, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { FocusService } from '../../services/focus.service';
import { AuthService } from '../../services/auth.service';


declare var lucide: any;

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements AfterViewInit {
  username = '';
  password = '';
  error = '';
  isLoading = false;

  constructor(
    private router: Router,
    private focusService: FocusService,
    private authService: AuthService
  ) {}


  ngAfterViewInit() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  onLogin() {
    if (!this.username || !this.password) {
      this.error = 'Please enter username and password.';
      return;
    }

    this.error = '';
    this.isLoading = true;

    this.isLoading = false;
    this.authService.mockLogin(this.username);
    this.focusService.startShiftManual();
    this.router.navigate(['/dashboard']);
  }
}

