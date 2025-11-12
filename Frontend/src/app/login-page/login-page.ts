import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';
import { AuthService } from '../auth.service';
import { trigger, state, style, animate, transition } from '@angular/animations';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './login-page.html',
  styleUrls: ['./login-page.css'],
  animations: [
    trigger('fadeInSlideDown', [
      state('void', style({ opacity: 0, transform: 'translateY(-20px)' })),
      transition(':enter', [ animate('600ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })) ]),
      transition(':leave', [ animate('600ms ease-in', style({ opacity: 0, transform: 'translateY(-20px)' })) ])
    ]),
    trigger('fadeIn', [
      state('void', style({ opacity: 0 })),
      transition(':enter', [ animate('1000ms ease-in', style({ opacity: 1 })) ]),
      transition(':leave', [ animate('500ms ease-out', style({ opacity: 0 })) ])
    ]),
    trigger('shake', [
      transition(':enter', [
        animate('0.1s', style({ transform: 'translateX(-5px)' })),
        animate('0.1s', style({ transform: 'translateX(5px)' })),
        animate('0.1s', style({ transform: 'translateX(-3px)' })),
        animate('0.1s', style({ transform: 'translateX(3px)' })),
        animate('0.1s', style({ transform: 'translateX(0)' }))
      ])
    ])
  ]
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  showLoginError = false;
  loginErrorMessage = '';
  shakeCard = false;
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private authService: AuthService
  ) {
    this.loginForm = this.fb.group({
      vendorId: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    this.resetStates();

    const vendorIdControl = this.loginForm.get('vendorId');
    const passwordControl = this.loginForm.get('password');

    // Trim values
    if (vendorIdControl && passwordControl) {
      vendorIdControl.setValue(vendorIdControl.value?.trim() || '', { emitEvent: false });
      passwordControl.setValue(passwordControl.value?.trim() || '', { emitEvent: false });
    }

    if (this.loginForm.valid) {
      this.isLoading = true;

      const VENDOR_ID = this.loginForm.get('vendorId')?.value;
      const VENDOR_PWD = this.loginForm.get('password')?.value;

      this.authService.login({ VENDOR_ID, VENDOR_PWD })
        .pipe(
          catchError((error) => {
            this.handleError('Login failed due to server error. Please try again.');
            return throwError(() => error);
          })
        )
        .subscribe({
          next: (response) => {
            this.isLoading = false;
            console.log('Backend login response:', response); // Debug log
            if (response.status === 'S' || response.status === 'Y') {
              this.authService.setAuthenticated(true);
              sessionStorage.setItem('vendorId', VENDOR_ID);
              if (this.loginForm.get('rememberMe')?.value) {
                localStorage.setItem('rememberedUser', VENDOR_ID);
              } else {
                localStorage.removeItem('rememberedUser');
              }
              this.showLoginError = false;
              this.loginErrorMessage = '';
              setTimeout(() => {
                this.router.navigate(['/dashboard/vendor-dashboard']);
              }, 0);
              return;
            } else {
              // Show a clear error with status and message for debugging
              this.handleError(`Login failed (status: ${response.status}). ${response.message || 'Vendor ID or password is incorrect.'}`);
            }
          },
          error: () => {
            this.handleError('Login failed. Please try again.');
          }
        });
    } else {
      this.handleError('Please fill in all required fields correctly.');
      this.markFormGroupTouched();
      this.hideErrorAfterDelay();
    }
  }

  private resetStates() {
    this.showLoginError = false;
    this.loginErrorMessage = '';
    this.shakeCard = false;
  }

  private handleError(message: string) {
    this.isLoading = false;
    this.showLoginError = true;
    // Prevent 'Login successful.' from being shown as an error
    if (message && message.trim().toLowerCase() === 'login successful.') {
      this.loginErrorMessage = 'An unknown error occurred. Please try again.';
    } else {
      this.loginErrorMessage = message;
    }
    this.shakeCard = true;
    this.cdr.detectChanges();
  }

  private markFormGroupTouched() {
    Object.keys(this.loginForm.controls).forEach(key => {
      this.loginForm.get(key)?.markAsTouched();
    });
  }

  private hideErrorAfterDelay() {
    setTimeout(() => {
      this.showLoginError = false;
      this.loginErrorMessage = '';
      this.shakeCard = false;
    }, 5000);
  }

  ngOnInit() {
    const rememberedUser = localStorage.getItem('rememberedUser');
    if (rememberedUser) {
      this.loginForm.patchValue({
        vendorId: rememberedUser,
        rememberMe: true
      });
    }
  }
}
