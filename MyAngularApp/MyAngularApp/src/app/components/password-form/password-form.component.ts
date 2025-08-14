import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';


// Angular Material Modules
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { BankingService } from '../../services/banking.service';


@Component({
  selector: 'app-password-form',
  templateUrl: './password-form.component.html',
    imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
  ],
  styleUrls: ['./password-form.component.css'],
})
export class PasswordFormComponent {
  password = '';
  confirmPassword = '';
  hidePassword = signal(true);
  hideConfirmPassword = signal(true);
  errorMessage = '';

  constructor(private bankingService: BankingService, private router: Router,private snackBar: MatSnackBar) {}

  togglePasswordVisibility() {
    this.hidePassword.set(!this.hidePassword());
  }

  toggleConfirmPasswordVisibility() {
    this.hideConfirmPassword.set(!this.hideConfirmPassword());
  }

  setPassword() {
    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match';
      return;
    }

   const custid = sessionStorage.getItem('signup_custid');
    if (!custid) {
      this.errorMessage = 'Missing customer ID';
      return;
    }

     const username = sessionStorage.getItem('signup_username');


 if (!custid || !username) {
  this.errorMessage = 'Missing user data';
  return;
}

    const payload = {
      custid: Number(custid),
     username,
      loginPassword: this.password,
    };

   this.bankingService.setPassword(payload.custid, payload.username,payload.loginPassword).subscribe({

      next: () => {
        sessionStorage.removeItem('signup_custid');
       const snackBarRef = this.snackBar.open('Password set successfully!', 'OK', {
        duration: 3000, // Auto close after 3 seconds
        panelClass: ['success-snackbar']
      });

      // Wait 3 seconds, then navigate to login
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 3000);
    },
      error: () => {
        this.errorMessage = 'Failed to set password. Try again.';
      }
    });
  }
  goBackToLogin() {
  this.router.navigate(['/login']); // or navigate if it's a separate route
}
   
}
