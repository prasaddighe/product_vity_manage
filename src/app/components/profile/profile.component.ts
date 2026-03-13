import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService, User } from '../../services/auth.service';
import { Observable } from 'rxjs';

declare var lucide: any;

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit, AfterViewInit {
  profileForm: FormGroup;
  currentUser$: Observable<User | null>;
  isUpdating = false;
  successMessage = '';
  errorMessage = '';
  selectedFile: File | null = null;
  imagePreview: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.currentUser$ = this.authService.currentUser$;
    this.profileForm = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      username: [{ value: '', disabled: true }]
    });
  }

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.profileForm.patchValue({
          fullName: user.fullName,
          email: user.email,
          username: user.username
        });
        this.imagePreview = user.profileImage || null;
      }
    });
  }

  ngAfterViewInit(): void {
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit(): void {
    if (this.profileForm.valid) {
      this.isUpdating = true;
      this.successMessage = '';
      this.errorMessage = '';

      const updatedData = this.profileForm.getRawValue();
      
      this.authService.updateProfile(updatedData).subscribe({
        next: () => {
          if (this.selectedFile) {
            this.authService.uploadProfileImage(this.selectedFile).subscribe({
              next: () => {
                this.isUpdating = false;
                this.successMessage = 'Profile updated successfully!';
                this.selectedFile = null;
              },
              error: (err) => {
                this.isUpdating = false;
                this.errorMessage = 'Failed to upload image.';
              }
            });
          } else {
            this.isUpdating = false;
            this.successMessage = 'Profile updated successfully!';
          }
        },
        error: (err) => {
          this.isUpdating = false;
          this.errorMessage = 'Failed to update profile info.';
        }
      });
    }
  }
}
