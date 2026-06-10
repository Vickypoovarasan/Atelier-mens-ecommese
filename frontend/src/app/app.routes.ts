import { Routes } from '@angular/router';

import { AdminComponent } from './features/admin/admin.component';
import { CartComponent } from './features/cart/cart.component';
import { CheckoutComponent } from './features/checkout/checkout.component';
import { LandingComponent } from './features/landing/landing.component';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { ResetComponent } from './features/auth/reset.component';
import { VerifyComponent } from './features/auth/verify.component';
import { OrdersComponent } from './features/orders/orders.component';
import { ProductDetailComponent } from './features/products/product-detail.component';
import { ProductListComponent } from './features/products/product-list.component';
import { adminGuard, authGuard } from './core/guards';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'landing', component: LandingComponent },
  { path: 'shop', component: ProductListComponent },
  { path: 'products/:id', component: ProductDetailComponent },
  { path: 'cart', component: CartComponent },
  { path: 'checkout', component: CheckoutComponent, canActivate: [authGuard] },
  { path: 'orders', component: OrdersComponent, canActivate: [authGuard] },
  // Profile route removed — profile tab hidden for customers
  { path: 'auth', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'verify', component: VerifyComponent },
  { path: 'reset', component: ResetComponent },
  { path: 'admin', component: AdminComponent, canActivate: [adminGuard] },
  { path: '**', redirectTo: '' }
];
