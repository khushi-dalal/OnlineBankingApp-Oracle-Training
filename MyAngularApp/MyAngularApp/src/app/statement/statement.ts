import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CurrencyPipe } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Component({
  selector: 'app-statement',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    HttpClientModule,
    CurrencyPipe
  ],
  templateUrl: './statement.html',
  styleUrls: ['./statement.css']
})
export class StatementComponent {
  activeSection: string = 'dashboard';
  fromDate: string = '';
  toDate: string = '';
  dateError: boolean = false;

  constructor(private router: Router, private http: HttpClient) {}

  statements = [
    { date: '2025-07-01', description: 'ATM Withdrawal', type: 'Debit', amount: 500, balance: 9500 },
    { date: '2025-07-02', description: 'Salary Credit', type: 'Credit', amount: 30000, balance: 39500 },
    { date: '2025-07-03', description: 'Electricity Bill', type: 'Debit', amount: 2000, balance: 37500 },
    { date: '2025-07-04', description: 'UPI to Paytm', type: 'Debit', amount: 1000, balance: 36500 },
  ];

  filteredStatements = [...this.statements];

  filterStatement() {
    if (!this.fromDate || !this.toDate) {
      this.dateError = true;
      this.filteredStatements = [];
      return;
    }

    this.dateError = false;
    const from = new Date(this.fromDate);
    const to = new Date(this.toDate);
    from.setHours(0, 0, 0, 0);
    to.setHours(23, 59, 59, 999);

    this.filteredStatements = this.statements.filter(txn => {
      const txnDate = new Date(txn.date);
      return txnDate >= from && txnDate <= to;
    });
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }

  downloadPDF() {
    const element = document.querySelector('.statements-section');
    if (!element) return;

    html2canvas(element as HTMLElement).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 10, pdfWidth, pdfHeight);
      pdf.save('BankStatement.pdf');
    });
  }
  

  sendStatementEmail() {
    const email = prompt('Enter your email address to receive the statement:');
    if (!email) return;

    const payload = {
      email: email,
      statements: this.filteredStatements
    };

    this.http.post('http://localhost:3000/api/send-statement-email', payload).subscribe({
  next: (response: any) => {
    console.log(response);
    alert(response.message);  // Shows "Email sent successfully"
  },
  error: (error: any) => {
    console.error(error);
    alert(error.error?.message || 'Failed to send email.');  // Shows detailed error
  }

  
});



  }


 
}
