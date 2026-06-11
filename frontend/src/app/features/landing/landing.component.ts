import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
 
@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="promo-strip">
      <div class="promo-track">
        @for (_ of [1, 2, 3]; track _) {
          <div class="promo-item" style="display: inline-flex; align-items: center; gap: 0.5rem;">
            <i class="fas fa-sparkles" style="color: var(--gold, #d4af37); font-size: 0.85rem;"></i>
            <span>Elevate your wardrobe. Use code</span>
            <strong style="color: var(--gold, #d4af37); letter-spacing: 0.05rem;">WELCOME10</strong>
            <span>for your first custom order. Free shipping across India.</span>
            <i class="fas fa-shipping-fast" style="color: var(--gold, #d4af37); font-size: 0.85rem; margin-left: 0.25rem;"></i>
          </div>
        }
      </div>
    </section>
 
    <section class="landing-hero" style="position: relative; overflow: hidden; padding: 6rem 2rem; min-height: 80vh; display: flex; align-items: center;">
      <div class="hero-slides" aria-hidden="true">
        <div class="hero-slide slide-one"></div>
        <div class="hero-slide slide-two"></div>
        <div class="hero-slide slide-three"></div>
      </div>
      <div class="landing-panel" style="position: relative; z-index: 10; max-width: 700px; padding: 2.5rem; background: rgba(10, 15, 26, 0.75); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,0.06); border-radius: 8px;">
        <p class="eyebrow" style="display: inline-flex; align-items: center; gap: 0.4rem; color: var(--gold, #d4af37); text-transform: uppercase; letter-spacing: 0.15rem; font-size: 0.85rem; margin-bottom: 1rem;">
          <i class="fas fa-crown" style="font-size: 0.75rem;"></i> Men's Threads Atelier
        </p>
        <h1 style="font-size: 2.25rem; font-weight: 300; line-height: 1.4; margin-bottom: 1rem; color: #fff;">Built for the modern man who values premium fit and effortless style.</h1>
        <p style="color: var(--muted, #8a99ad); font-size: 1.05rem; line-height: 1.6; margin-bottom: 2rem;">
          @if (auth.session().loggedIn) {
            Welcome back, <strong style="color: var(--gold, #d4af37);">{{ auth.isAdmin() ? 'Admin' : (auth.session().email || '').split('@')[0] || 'User' }}</strong>!<br>
          }
          Discover crisp tailored essentials, elevated streetwear, and seamless shopping across your favorite collections.
        </p>
        <div class="hero-actions" style="display: flex; flex-wrap: wrap; gap: 1rem;">
          <a routerLink="/shop" class="btn btn-primary" style="display: inline-flex; align-items: center; gap: 0.5rem; height: 3rem; padding: 0 1.75rem;">
            <i class="fas fa-shopping-bag"></i> Shop Now
          </a>
          @if (!auth.session().loggedIn) {
            <a routerLink="/login" class="btn btn-outline" style="display: inline-flex; align-items: center; gap: 0.5rem; height: 3rem; padding: 0 1.5rem;">
              <i class="fas fa-sign-in-alt"></i> Login
            </a>
            <a routerLink="/register" class="btn btn-outline" style="display: inline-flex; align-items: center; gap: 0.5rem; height: 3rem; padding: 0 1.5rem;">
              <i class="fas fa-user-plus"></i> Register
            </a>
          }
        </div>
      </div>
    </section>
 
    <section class="container featured-banner" style="margin-top: 4rem; margin-bottom: 4rem;">
      <h2 class="section-title" style="display: flex; align-items: center; gap: 0.5rem; font-size: 1.5rem; font-weight: 400; margin-bottom: 1.5rem;">
        <i class="fas fa-star" style="color: var(--gold, #d4af37); font-size: 1.1rem;"></i> Featured Collection
      </h2>
      <article class="featured-card">
        <img src="https://images.unsplash.com/photo-1495020689067-958852a7765e?w=1600&q=80" alt="Featured menswear collection">
        <div class="featured-content">
          <p style="display: flex; align-items: center; gap: 0.35rem; color: var(--gold, #d4af37); font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05rem;"><i class="fas fa-bookmark"></i> Editor's pick</p>
          <h3>Seasonal wardrobe essentials with elevated tailoring</h3>
          <a routerLink="/shop" style="display: inline-flex; align-items: center; gap: 0.4rem; font-weight: 500; text-decoration: none; transition: color 0.2s;">
            Explore the collection <i class="fas fa-arrow-right" style="font-size: 0.8rem;"></i>
          </a>
        </div>
      </article>
    </section>
 
    <section class="container collection-section" style="margin-bottom: 4rem;">
      <h2 class="section-title" style="display: flex; align-items: center; gap: 0.5rem; font-size: 1.5rem; font-weight: 400; margin-bottom: 1.5rem;">
        <i class="fas fa-th-large" style="color: var(--gold, #d4af37); font-size: 1.1rem;"></i> Signature Lookbooks
      </h2>
      <div class="collection-grid">
        @for (tile of collections; track tile.title) {
          <article class="collection-tile">
            <img [src]="tile.image" [alt]="tile.title">
            <div class="collection-overlay">
              <div>
                <p style="display: flex; align-items: center; gap: 0.35rem; color: var(--gold, #d4af37);"><i class="far fa-compass"></i> {{ tile.label }}</p>
                <h3>{{ tile.title }}</h3>
              </div>
            </div>
          </article>
        }
      </div>
    </section>
 
    <section class="container" style="margin-bottom: 4rem;">
      <h2 class="section-title" style="display: flex; align-items: center; gap: 0.5rem; font-size: 1.5rem; font-weight: 400; margin-bottom: 1.5rem;">
        <i class="fas fa-shield-alt" style="color: var(--gold, #d4af37); font-size: 1.1rem;"></i> Why Choose Men's Threads
      </h2>
      <div class="feature-grid">
        @for (feature of features; track feature.title) {
          <article class="feature-card" style="padding: 2rem; background: rgba(255,255,255,0.01); border: 1px solid rgba(255,255,255,0.04); border-radius: 6px; transition: all 0.2s;">
            <span class="feature-icon" style="display: inline-flex; align-items: center; justify-content: center; width: 3rem; height: 3rem; border-radius: 50%; background: rgba(212,175,55,0.1); color: var(--gold, #d4af37); font-size: 1.25rem; margin-bottom: 1.25rem;">
              <i class="fas" [class]="feature.iconClass"></i>
            </span>
            <h3 style="font-size: 1.15rem; font-weight: 500; margin-bottom: 0.5rem; color: #fff;">{{ feature.title }}</h3>
            <p style="color: var(--muted, #8a99ad); font-size: 0.95rem; line-height: 1.5; margin: 0;">{{ feature.copy }}</p>
          </article>
        }
      </div>
    </section>
 
    <section class="badge-strip container" style="display: flex; flex-wrap: wrap; justify-content: space-around; gap: 1.5rem; padding: 1.5rem 1rem; border-top: 1px solid rgba(255,255,255,0.04); border-bottom: 1px solid rgba(255,255,255,0.04); margin-bottom: 4rem; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05rem; color: var(--muted, #8a99ad);">
      <div style="display: flex; align-items: center; gap: 0.4rem;"><i class="fas fa-shipping-fast" style="color: var(--gold, #d4af37);"></i> Free shipping</div>
      <div style="display: flex; align-items: center; gap: 0.4rem;"><i class="fas fa-undo" style="color: var(--gold, #d4af37);"></i> Easy returns</div>
      <div style="display: flex; align-items: center; gap: 0.4rem;"><i class="fas fa-lock" style="color: var(--gold, #d4af37);"></i> Secure checkout</div>
      <div style="display: flex; align-items: center; gap: 0.4rem;"><i class="fas fa-tape" style="color: var(--gold, #d4af37);"></i> Fit guarantee</div>
      <div style="display: flex; align-items: center; gap: 0.4rem;"><i class="fas fa-map-marker-alt" style="color: var(--gold, #d4af37);"></i> Made in India</div>
    </section>
 
    <section class="container newsletter-panel" style="margin-bottom: 5rem;">
      <div class="newsletter-card" style="padding: 3rem; background: linear-gradient(135deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0) 100%); border: 1px solid rgba(255,255,255,0.06); border-radius: 8px;">
        <div>
          <p class="eyebrow" style="display: inline-flex; align-items: center; gap: 0.35rem; color: var(--gold, #d4af37); text-transform: uppercase; letter-spacing: 0.05rem; font-size: 0.85rem; margin-bottom: 0.5rem;">
            <i class="far fa-envelope"></i> Stay in the loop
          </p>
          <h2 style="font-size: 1.75rem; font-weight: 400; margin-bottom: 0.5rem; color: #fff;">Get 10% off your first order</h2>
          <p style="color: var(--muted, #8a99ad); font-size: 0.95rem; line-height: 1.5; margin-bottom: 0;">Subscribe for early access to new drops, curated offers, and exclusive Atelier updates.</p>
        </div>
        <form class="newsletter-form" style="display: flex; gap: 0.75rem; align-items: center; margin-top: 1.5rem;">
          <div style="position: relative; display: flex; align-items: center; flex-grow: 1; max-width: 400px;">
            <i class="far fa-envelope-open" style="position: absolute; left: 1rem; color: var(--muted, #8a99ad); opacity: 0.6; pointer-events: none;"></i>
            <input
              type="email"
              placeholder="Enter your email address"
              style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.75rem !important; height: 3rem;"
            >
          </div>
          <button type="button" class="btn btn-primary" style="display: inline-flex; align-items: center; gap: 0.35rem; height: 3rem; padding: 0 1.5rem;">
            Subscribe <i class="fas fa-paper-plane" style="font-size: 0.85rem;"></i>
          </button>
        </form>
      </div>
    </section>
 
    <section class="reviews-marquee" style="background: rgba(255,255,255,0.01); padding: 4rem 0; border-top: 1px solid rgba(255,255,255,0.03); border-bottom: 1px solid rgba(255,255,255,0.03); margin-bottom: 4rem;">
      <div class="container" style="text-align: center; margin-bottom: 2rem;">
        <h2 class="section-title" style="justify-content: center; display: flex; align-items: center; gap: 0.5rem; font-size: 1.5rem; font-weight: 400; margin-bottom: 0.5rem;">
          <i class="fas fa-quote-left" style="color: var(--gold, #d4af37); font-size: 1rem;"></i> What Our Customers Say
        </h2>
        <p class="review-subtitle" style="color: var(--muted, #8a99ad); margin: 0; font-size: 0.95rem;">Join thousands of gentlemen wearing Atelier</p>
      </div>
      <div class="marquee-container">
        @for (review of duplicatedReviews; track $index) {
          <article class="review-card" style="padding: 1.5rem; background: #0c111d; border: 1px solid rgba(255,255,255,0.04); border-radius: 6px; min-width: 300px;">
            <div class="rating" style="color: var(--gold, #d4af37); font-size: 0.85rem; letter-spacing: 0.1rem; margin-bottom: 0.75rem;">
              <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i>
            </div>
            <p style="font-size: 0.95rem; color: rgba(255,255,255,0.8); line-height: 1.5; font-style: italic; margin-bottom: 0.75rem;">"{{ review.copy }}"</p>
            <strong style="font-size: 0.85rem; color: var(--gold, #d4af37); font-weight: 500; display: block; text-align: right;">— {{ review.name }}</strong>
          </article>
        }
      </div>
    </section>
 
    <footer class="footer" style="background: #060911; border-top: 1px solid rgba(255,255,255,0.05); padding: 4rem 0 2rem 0; font-size: 0.9rem;">
      <div class="container footer-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 2.5rem; margin-bottom: 3rem;">
        <div>
          <p class="footer-title" style="color: #fff; font-weight: 500; margin-bottom: 1.25rem; text-transform: uppercase; letter-spacing: 0.05rem; display: flex; align-items: center; gap: 0.4rem;">
            <i class="fas fa-building" style="color: var(--gold, #d4af37); font-size: 0.85rem;"></i> Atelier HQ
          </p>
          <p style="color: var(--muted, #8a99ad); line-height: 1.6;">123 Fashion Tech Boulevard<br>Suite 400<br>Chennai, India</p>
        </div>
        <div>
          <p class="footer-title" style="color: #fff; font-weight: 500; margin-bottom: 1.25rem; text-transform: uppercase; letter-spacing: 0.05rem; display: flex; align-items: center; gap: 0.4rem;">
            <i class="fas fa-compass" style="color: var(--gold, #d4af37); font-size: 0.85rem;"></i> Explore
          </p>
          <div style="display: flex; flex-direction: column; gap: 0.6rem;">
            <a routerLink="/landing" style="color: var(--muted, #8a99ad); text-decoration: none;">Overview</a>
            <a routerLink="/shop" style="color: var(--muted, #8a99ad); text-decoration: none;">The Collection</a>
            <a routerLink="/login" style="color: var(--muted, #8a99ad); text-decoration: none;">Your Account</a>
          </div>
        </div>
        <div>
          <p class="footer-title" style="color: #fff; font-weight: 500; margin-bottom: 1.25rem; text-transform: uppercase; letter-spacing: 0.05rem; display: flex; align-items: center; gap: 0.4rem;">
            <i class="fas fa-info-circle" style="color: var(--gold, #d4af37); font-size: 0.85rem;"></i> Support
          </p>
          <div style="display: flex; flex-direction: column; gap: 0.6rem;">
            <a style="color: var(--muted, #8a99ad); cursor: pointer;">Terms of Service</a>
            <a style="color: var(--muted, #8a99ad); cursor: pointer;">Privacy Charter</a>
            <a style="color: var(--muted, #8a99ad); cursor: pointer;">Shipping Logistics</a>
          </div>
        </div>
        <div>
          <p class="footer-title" style="color: #fff; font-weight: 500; margin-bottom: 1.25rem; text-transform: uppercase; letter-spacing: 0.05rem; display: flex; align-items: center; gap: 0.4rem;">
            <i class="fas fa-envelope" style="color: var(--gold, #d4af37); font-size: 0.85rem;"></i> Contact Us
          </p>
          <p style="color: var(--muted, #8a99ad); line-height: 1.6; margin-bottom: 0.75rem;">
            <i class="far fa-envelope" style="font-size: 0.85rem; margin-right: 0.35rem;"></i> support&#64;mensthreads.com<br>
            <i class="fas fa-phone-alt" style="font-size: 0.85rem; margin-right: 0.35rem;"></i> +91 98765 43210
          </p>
          <p style="color: var(--muted, #8a99ad); font-size: 0.8rem; opacity: 0.8;"><i class="far fa-clock"></i> Mon-Sat: 10am - 7pm</p>
        </div>
      </div>
      <div class="footer-bottom" style="text-align: center; padding-top: 1.5rem; border-top: 1px solid rgba(255,255,255,0.04); color: var(--muted, #8a99ad); font-size: 0.8rem; letter-spacing: 0.02rem;">
        &copy; 2026 Men's Threads Co. All Rights Reserved.
      </div>
    </footer>
  `
})
export class LandingComponent {
  readonly auth = inject(AuthService);
 
  readonly collections = [
    {
      label: 'Tailored',
      title: 'Sharp suiting for evening and office',
      image: 'https://images.unsplash.com/photo-1621335829175-95f437384d7c?auto=format&fit=crop&w=1200&q=80'
    },
    {
      label: 'Essential',
      title: 'Textured shirts with refined drape',
      image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1200&q=80'
    },
    {
      label: 'Limited',
      title: 'Street-ready staples with smart details',
      image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1200&q=80'
    }
  ];
 
  // Upgraded data structure to reference class identifiers smoothly in the UI
  readonly features = [
    { iconClass: 'fa-gem', title: 'Curated luxury essentials', copy: 'Designed for confident wear and effortless wardrobe elevation.' },
    { iconClass: 'fa-bolt', title: 'Fast checkout', copy: 'Secure payment and quick delivery make shopping smooth every time.' },
    { iconClass: 'fa-shield-alt', title: 'Trusted experience', copy: 'Every order is backed by customer-first support and transparent returns.' }
  ];
 
  readonly reviews = [
    { name: 'Rahul S., Chennai', copy: 'The fit on the luxury shirts is incredible. It drapes perfectly around the shoulders.' },
    { name: 'Vikram Malhotra', copy: 'Hands down the best smart-casual shirts I own. The fabric feels premium immediately.' },
    { name: 'Adithya K.', copy: 'Fast checkout and secure processing. My suiting package arrived in perfect condition.' },
    { name: 'Rohan Mehra', copy: 'Atelier has completely elevated my office wardrobe essentials.' },
    { name: 'Dev Anand, Mumbai', copy: 'The smart staples are comfortable, structured, and hold up beautifully.' }
  ];
 
  readonly duplicatedReviews = [...this.reviews, ...this.reviews];
}
 