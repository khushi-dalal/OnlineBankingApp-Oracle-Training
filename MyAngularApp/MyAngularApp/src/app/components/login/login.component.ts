import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { BankingService } from '../../services/banking.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  username = signal('');
  password = signal('');
  hidePassword = signal(true);
  isLoading = signal(false);
    signupName: string = '';
  signupEmail: string = '';
  signupDOB: string = '';
  signupAadhar: string = '';
  signupPan: string = '';
  signupAddress: string = '';
  signupPassword: string = '';
  signupTxnPassword: string = '';
  signupError: string = '';
  signupSuccess: string = '';
   mode: 'login' | 'signup' | 'setPassword' = 'login';
  
   

  constructor(
    private bankingService: BankingService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  async onLogin() {
    if (!this.username() || !this.password()) {
      this.snackBar.open('Please enter Customer ID and password', 'Close', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    const loginPayload = {
      custid: parseInt(this.username(), 10),
      password: this.password()
    };

    this.isLoading.set(true);

    this.bankingService.login(loginPayload).subscribe({
      next: (user: any) => {
        this.bankingService.setCurrentUser(user);
        this.snackBar.open('Login successful!', 'Close', {
          duration: 2000,
          panelClass: ['success-snackbar']
        });
        this.router.navigate(['/dashboard']);
        this.isLoading.set(false);
      },
      error: (error) => {
        if (error.status === 401) {
          this.snackBar.open('Invalid Customer ID or Password', 'Close', {
            duration: 3000,
            panelClass: ['error-snackbar']
          });
        } else {
          this.snackBar.open('Login failed. Please try again later.', 'Close', {
            duration: 3000,
            panelClass: ['error-snackbar']
          });
        }
        this.isLoading.set(false);
      }
    });
  }
  
  toggleAuthMode() {
  this.mode = this.mode === 'login' ? 'signup' : 'login';
}
closeSignup() {
  // Example: Navigate away or hide the signup modal
  this.router.navigate(['/login']);
}


  togglePasswordVisibility() {
    this.hidePassword.set(!this.hidePassword());
  }

  
  onSignup(): void {
    const signupData = {
      name: this.signupName,
      email: this.signupEmail,
      dob: this.signupDOB,
      aadhar: this.signupAadhar,
      pan: this.signupPan,
      address: this.signupAddress,
      loginPassword: this.signupPassword,
      txnPassword: this.signupTxnPassword
    };

    this.bankingService.signup(signupData).subscribe({
  next: (response: any) => {
    const custid = response.custid;
    console.log('Signup response:', response);
 // assuming backend returns it like { custid: 123 }
    if (custid) {
      sessionStorage.setItem('signup_custid', custid);
      this.snackBar.open(`Signup successful! Your Customer ID is ${custid}`, 'Close', {
  duration: 3000,
  panelClass: ['success-snackbar']
});
localStorage.setItem('currentUser', JSON.stringify({
  name: this.signupName,     // the name from your form
  custid: response.custid  // whatever your backend returned
}));
sessionStorage.setItem('signup_username', this.signupName);
sessionStorage.setItem('signup_custid', response.custid);

setTimeout(() => this.router.navigate(['/set-password']), 3000);

      
    } else {
      this.signupError = 'Invalid response from server';
    }
  },
  error: (err) => {
    console.error('Signup failed:', err);
    this.signupError = 'Signup failed. Try again.';
  }
});
  }

  private clearSignupFields(): void {
    this.signupName = '';
    this.signupEmail = '';
    this.signupDOB = '';
    this.signupAadhar = '';
    this.signupPan = '';
    this.signupAddress = '';
    this.signupPassword = '';
    this.signupTxnPassword = '';
  }


  setCredentials(username: string, password: string) {
    this.username.set(username);
    this.password.set(password);
  }
  
}


