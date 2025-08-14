import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatStepperModule } from '@angular/material/stepper';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { BankingService } from '../../services/banking.service';
import { Customer } from '../../models/customer.model';
import { Payee } from '../../models/payee.model';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatStepperModule,
    MatSnackBarModule,
    MatDialogModule
  ],
  templateUrl: './transfer.component.html',
  styleUrls: ['./transfer.component.css']
})
export class TransferComponent implements OnInit {
  currentUser = signal<Customer | null>(null);
  payees = signal<Payee[]>([]);
  selectedPayee = signal<Payee | null>(null);
  transferAmount = signal<number>(0);
  transferNote = signal<string>('');
  isLoading = signal(true);
  isProcessing = signal(false);
  
  // Mock account balance
  accountBalance = signal(125750.50);
  
  // Transfer limits
  maxTransferAmount = 100000;
  minTransferAmount = 1;

  constructor(
    private bankingService: BankingService,
    public router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadData();
    
    // Check if payee is pre-selected from query params
    this.route.queryParams.subscribe(params => {
      if (params['payeeId']) {
        const payeeId = parseInt(params['payeeId']);
        const payee = this.payees().find(p => p.payeeid === payeeId);
        if (payee) {
          this.selectedPayee.set(payee);
        }
      }
    });
  }

  loadData() {
    const user = this.bankingService.getCurrentUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    this.currentUser.set(user);
    
    // Load user's payees
    this.bankingService.getPayeesByCustomerId(user.custid).subscribe({
      next: (payees: Payee[]) => {
        this.payees.set(payees);
        this.isLoading.set(false);
      },
      error: (error: any) => {
        console.error('Error loading payees:', error);
        this.snackBar.open('Error loading payees', 'Close', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
        this.isLoading.set(false);
      }
    });
  }

  onPayeeSelect(payee: Payee) {
    this.selectedPayee.set(payee);
  }

  validateTransfer(): boolean {
    if (!this.selectedPayee()) {
      this.snackBar.open('Please select a payee', 'Close', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return false;
    }

    if (this.transferAmount() < this.minTransferAmount) {
      this.snackBar.open(`Minimum transfer amount is ₹${this.minTransferAmount}`, 'Close', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return false;
    }

    if (this.transferAmount() > this.maxTransferAmount) {
      this.snackBar.open(`Maximum transfer amount is ₹${this.maxTransferAmount}`, 'Close', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return false;
    }

    if (this.transferAmount() > this.accountBalance()) {
      this.snackBar.open('Insufficient balance', 'Close', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return false;
    }

    return true;
  }

  onTransfer() {
    if (!this.validateTransfer()) {
      return;
    }

    this.isProcessing.set(true);

    // Simulate transfer processing
    setTimeout(() => {
      // Update account balance (mock)
      this.accountBalance.set(this.accountBalance() - this.transferAmount());
      
      this.snackBar.open('Transfer completed successfully!', 'Close', {
        duration: 3000,
        panelClass: ['success-snackbar']
      });
      
      this.isProcessing.set(false);
      
      // Reset form
      this.selectedPayee.set(null);
      this.transferAmount.set(0);
      this.transferNote.set('');
      
      // Navigate back to dashboard
      setTimeout(() => {
        this.router.navigate(['/dashboard']);
      }, 1500);
    }, 2000);
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  }

  getTransferFee(): number {
    // Mock transfer fee calculation
    if (this.transferAmount() <= 10000) {
      return 0;
    } else if (this.transferAmount() <= 50000) {
      return 5;
    } else {
      return 10;
    }
  }

  getTotalAmount(): number {
    return this.transferAmount() + this.getTransferFee();
  }
}
