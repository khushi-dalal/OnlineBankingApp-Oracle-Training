import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { PayeesComponent } from './components/payees/payees.component';
import { TransferComponent } from './components/transfer/transfer.component';
import { LoginComponent } from './components/login/login.component';
import { StatementComponent } from './statement/statement';
import { PasswordFormComponent } from './components/password-form/password-form.component';


export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'payees', component: PayeesComponent },
  { path: 'transfer', component: TransferComponent },
  { path: 'statements', component: StatementComponent },
  {
  path: 'set-password',
  component: PasswordFormComponent
},
  { path: '**', redirectTo: '/dashboard' },


];
