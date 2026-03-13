import { Component, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

declare var lucide: any;

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent implements AfterViewInit {
  fullName = '';
  username = '';
  email = '';
  password = '';
  error = '';
  successMsg = '';
  isLoading = false;

  constructor(private router: Router) {}

  ngAfterViewInit() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  onRegister() {
    if (!this.fullName || !this.username || !this.email || !this.password) {
      this.error = 'Please fill in all required fields.';
      return;
    }

    this.error = '';
    this.successMsg = '';
    this.isLoading = true;

    this.isLoading = false;
    this.successMsg = 'Account created successfully! Redirecting to login...';
    setTimeout(() => this.router.navigate(['/login']), 1500);
  }
}
