import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { Customer } from '../models/customer.model';
import { Payee } from '../models/payee.model';
import { Login } from '../models/login.model';

@Injectable({
  providedIn: 'root'
})
export class BankingService {
  private loginApiUrl = 'http://localhost:8083';
  private customerApiUrl = 'http://localhost:8082';
  private payeeApiUrl = 'http://localhost:8081';

  private currentUserSubject = new BehaviorSubject<Customer | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: Object) {
    if (isPlatformBrowser(this.platformId)) {
      const user = localStorage.getItem('currentUser');
      if (user) {
        this.currentUserSubject.next(JSON.parse(user));
      }
    }
  }

  // Login
  login(loginData: { custid: number; password: string }): Observable<any> {
    console.log('Logging in with:', loginData);
    return this.http.post(`${this.loginApiUrl}/login`, loginData);
  }

  // Logins
  getAllLogins(): Observable<Login[]> {
    return this.http.get<Login[]>(`${this.loginApiUrl}/login/all`);
  }

  getLoginById(id: number): Observable<Login> {
    return this.http.get<Login>(`${this.loginApiUrl}/login/${id}`);
  }

  // Customers
  getAllCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${this.customerApiUrl}/customers`);
  }

  getCustomerById(id: number): Observable<Customer> {
    return this.http.get<Customer>(`${this.customerApiUrl}/customers/${id}`);
  }

  getCustomerDetails(): Observable<Customer> {
  return this.http.get<Customer>(`${this.customerApiUrl}/customers/by-id`);
}


  // Payees
  getAllPayees(): Observable<Payee[]> {
    return this.http.get<Payee[]>(`${this.payeeApiUrl}/payees`);
  }

  getPayeesByCustomerId(customerId: number): Observable<Payee[]> {
    return this.http.get<Payee[]>(`${this.payeeApiUrl}/payees/customer/${customerId}`);
  }

  // Add a new payee
addPayee(payee: Payee): Observable<Payee> {
  return this.http.post<Payee>('http://localhost:8081/payees', payee);
}

// Update an existing payee
updatePayeeName(payeeId: number, name: string) {
  return this.http.put(`http://localhost:8081/payees/${payeeId}/name`, null, {
    params: { name }
  });
}

updatePayeeBank(payeeId: number, bank: string, ifsc: string, accno: string) {
  return this.http.put(`http://localhost:8081/payees/${payeeId}/bank`, null, {
    params: { bank, ifsc, accno }
  });
}




// Delete a payee by ID
deletePayee(payeeId: number): Observable<void> {
  return this.http.delete<void>(`http://localhost:8081/payees/${payeeId}`);
}


  
  // Auth session
  setCurrentUser(user: Customer): void {
    this.currentUserSubject.next(user);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('currentUser', JSON.stringify(user));
    }
  }

  getCurrentUser(): Customer | null {
    if (isPlatformBrowser(this.platformId)) {
      const user = localStorage.getItem('currentUser');
      return user ? JSON.parse(user) : null;
    }
    return null;
  }

  logout(): void {
    this.currentUserSubject.next(null);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('currentUser');
    }
  }

  isLoggedIn(): boolean {
    return !!this.getCurrentUser();
  }
  signup(signupData: any): Observable<any> {
  return this.http.post(`${this.customerApiUrl}/customers/register`, signupData);
}

register(signupData: any): Observable<any> {
  return this.http.post(`$(this.loginApiUrl)/login/register`, signupData);
}

setPassword(customerId: number, username: string, loginPassword: string): Observable<any> {
  return this.http.post(`${this.loginApiUrl}/auth/set-password`, {
    customerId,
    username,
    loginPassword
  });
}



}
