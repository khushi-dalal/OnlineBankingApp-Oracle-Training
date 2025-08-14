import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { BankingService } from '../../services/banking.service';
import { Customer } from '../../models/customer.model';
import { Payee } from '../../models/payee.model';

@Component({
  selector: 'app-payees',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatTableModule,
    MatChipsModule,
    MatSnackBarModule
  ],
  templateUrl: './payees.component.html',
  styleUrls: ['./payees.component.css']
})
export class PayeesComponent implements OnInit {
  currentUser = signal<Customer | null>(null);
  payees = signal<Payee[]>([]);
  isLoading = signal(true);
  displayedColumns: string[] = ['avatar', 'name', 'bank', 'ifsc', 'account', 'actions'];

  constructor(
    private bankingService: BankingService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  goToHome(): void {
    this.router.navigate(['/']); // or '/home' if that's your home route
  }



  ngOnInit() {
    this.loadData();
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

  onTransfer(payee: Payee) {
    this.router.navigate(['/transfer'], { 
      queryParams: { payeeId: payee.payeeid } 
    });
  }

onEditPayee(payee: Payee) {
const name = prompt('Edit name:', payee.name);
const bank = prompt('Edit bank:', payee.bank);
const ifsc = prompt('Edit IFSC:', payee.ifsc);
const accno = prompt('Edit account number:', payee.accno);

if (name && name !== payee.name) {
// Call separate endpoint to update name
this.bankingService.updatePayeeName(payee.payeeid, name).subscribe({
next: () => {
this.snackBar.open('Name updated successfully', 'Close', { duration: 2000 });
this.loadData();
},
error: () => {
this.snackBar.open('Failed to update name', 'Close', { duration: 2000 });
}
});
}

if ((bank && bank !== payee.bank) || (ifsc && ifsc !== payee.ifsc) || (accno && accno !== payee.accno)) {
// Call separate endpoint to update bank details
this.bankingService.updatePayeeBank(payee.payeeid, bank!, ifsc!, accno!).subscribe({
next: () => {
this.snackBar.open('Bank details updated successfully', 'Close', { duration: 2000 });
this.loadData();
},
error: () => {
this.snackBar.open('Failed to update bank details', 'Close', { duration: 2000 });
}
});
}
}

 onDeletePayee(payee: Payee) {
  if (confirm(`Are you sure you want to delete ${payee.name}?`)) {
    this.bankingService.deletePayee(payee.payeeid).subscribe({
      next: () => {
        this.snackBar.open('Payee deleted successfully', 'Close', { duration: 3000 });
        this.loadData();
      },
      error: () => {
        this.snackBar.open('Failed to delete payee', 'Close', { duration: 3000 });
      }
    });
  }
}


  onAddPayee() {
  const name = prompt('Enter payee name');
  const bank = prompt('Enter bank name');
  const ifsc = prompt('Enter IFSC code');
  const accno = prompt('Enter account number');

  const currentUser = this.currentUser();

  if (name && bank && ifsc && accno && currentUser) {
    const newPayee: Payee = {
      payeeid: 0, // Backend should ignore this or auto-generate
      name,
      bank,
      ifsc,
      accno,
      custid: currentUser.custid
    };

    this.bankingService.addPayee(newPayee).subscribe({
      next: () => {
        this.snackBar.open('Payee added successfully', 'Close', { duration: 3000 });
        this.loadData(); // Refresh payee list
      },
      error: () => {
        this.snackBar.open('Failed to add payee', 'Close', { duration: 3000 });
      }
    });
  }
}


  goBack() {
    this.router.navigate(['/dashboard']);
  }

  maskAccountNumber(accountNumber: string): string {
    if (accountNumber.length <= 4) return accountNumber;
    const visibleDigits = accountNumber.slice(-4);
    const maskedPart = '*'.repeat(accountNumber.length - 4);
    return maskedPart + visibleDigits;
  }
}
