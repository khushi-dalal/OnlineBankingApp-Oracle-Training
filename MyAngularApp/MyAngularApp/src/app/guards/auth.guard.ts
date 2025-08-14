import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { BankingService } from '../services/banking.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private bankingService: BankingService,
    private router: Router
  ) {}

  canActivate(): boolean {
    if (this.bankingService.isLoggedIn()) {
      return true;
    } else {
      this.router.navigate(['/login']);
      return false;
    }
  }
}
