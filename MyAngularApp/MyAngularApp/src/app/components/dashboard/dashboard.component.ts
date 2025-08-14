import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';
import { BankingService } from '../../services/banking.service';
import { Customer } from '../../models/customer.model';
import { Payee } from '../../models/payee.model';
import { FormsModule } from '@angular/forms';
import { RouterOutlet } from '@angular/router';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { StatementComponent } from '../../statement/statement';


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatGridListModule,
    MatMenuModule,
    MatBadgeModule,
    MatDividerModule,
     FormsModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
customer: Customer | null = null;
  showProfileDetails: boolean = false;

    

           // All transactions (dummy or real)
 
 
  

  currentUser = signal<Customer | null>(null);
  payees = signal<Payee[]>([]);
  isLoading = signal(true);

  accountBalance = signal(125750.50);
  recentTransactions = signal([
    { id: 1, description: 'Salary Credit', amount: 45000, date: new Date('2024-01-20'), type: 'credit' },
    { id: 2, description: 'Electricity Bill', amount: -2500, date: new Date('2024-01-19'), type: 'debit' },
    { id: 3, description: 'Online Transfer', amount: -15000, date: new Date('2024-01-18'), type: 'debit' },
    { id: 4, description: 'Interest Credit', amount: 1250, date: new Date('2024-01-17'), type: 'credit' },
    { id: 5, description: 'ATM Withdrawal', amount: -5000, date: new Date('2024-01-16'), type: 'debit' }
  ]);

  quickActions = [
    { icon: 'send', title: 'Transfer Money', description: 'Send money to payees', action: 'transfer' },
    { icon: 'receipt_long', title: 'View Statements', description: 'Download statements', action: 'statements' },
    { icon: 'people', title: 'Manage Payees', description: 'Add or edit payees', action: 'payees' },
    { icon: 'account_balance_wallet', title: 'Bill Payments', description: 'Pay utility bills', action: 'bills' },
    { icon: 'credit_card', title: 'Cards', description: 'Manage your cards', action: 'cards' },
    { icon: 'savings', title: 'Investments', description: 'View investments', action: 'investments' }
  ];

  constructor(
    private bankingService: BankingService,
    private router: Router
  ) {}

  goToStatements() {
    this.router.navigate(['/statements']);
  }

  ngOnInit(): void {
    this.loadUserData();
  }

  loadUserData() {
    const stored = this.bankingService.getCurrentUser();
    if (!stored) {
      this.router.navigate(['/login']);
      return;
    }

    this.bankingService.getCustomerById(stored.custid).subscribe({
      next: (cust) => {
        this.customer = cust;
        this.currentUser.set(cust);

        this.bankingService.getPayeesByCustomerId(cust.custid).subscribe({
          next: (list) => {
            this.payees.set(list);
            this.isLoading.set(false);
          },
          error: () => {
            console.error('Error loading payees');
            this.isLoading.set(false);
          }
        });
      },
      error: () => {
        console.error('Failed to load customer details');
        this.router.navigate(['/login']);
      }
    });
  }

  viewProfile(): void {
    console.log('Clicked!')
    this.showProfileDetails = true;
    const userId = localStorage.getItem('userId');

    if (userId) {
      this.bankingService.getCustomerDetails().subscribe({
    next: (data) => {
      this.customer = data;
      this.showProfileDetails = true;
    },
    error: (err) => {
      console.error('Error fetching customer details', err);
    }
  });
} else {
      console.warn('User ID not found in localStorage');
    }
  }

  

  onQuickAction(action: string) {
    switch (action) {
      case 'transfer':
        this.router.navigate(['/transfer']);
        break;
      case 'payees':
        this.router.navigate(['/payees']);
        break;
      case 'statements':
        this.router.navigate(['/statements']);
  break;
      case 'bills':
        console.log('Bill payments feature coming soon');
        break;
      case 'cards':
        console.log('Cards management feature coming soon');
        break;
      case 'investments':
        console.log('Investments feature coming soon');
        break;
    }
  }

  onLogout() {
    this.bankingService.logout();
    this.router.navigate(['/login']);
  }

  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  }

  getAbsoluteAmount(amount: number): number {
    return Math.abs(amount);
  }
}
