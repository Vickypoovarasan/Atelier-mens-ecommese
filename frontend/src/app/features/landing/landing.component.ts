import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="promo-strip">
      <div class="promo-track">
        @for (_ of [1, 2, 3]; track _) {
          <div class="promo-item">
            <span>Elevate your wardrobe. Use code</span>
            <strong>WELCOME10</strong>
            <span>for your first custom order. Free shipping across India.</span>
          </div>
        }
      </div>
    </section>

    <section class="landing-hero">
      <div class="hero-slides" aria-hidden="true">
        <div class="hero-slide slide-one"></div>
        <div class="hero-slide slide-two"></div>
        <div class="hero-slide slide-three"></div>
      </div>
      <div class="landing-panel">
        <p class="eyebrow">Men's Threads Atelier</p>
        <h1>Built for the modern man who values premium fit and effortless style.</h1>
        <p>Discover crisp tailored essentials, elevated streetwear, and seamless shopping across your favorite collections.</p>
        <div class="hero-actions">
          <a routerLink="/shop" class="btn btn-primary">Shop Now</a>
          <a routerLink="/login" class="btn btn-outline">Login</a>
          <a routerLink="/register" class="btn btn-outline">Register</a>
        </div>
      </div>
    </section>

    <section class="container featured-banner">
      <h2 class="section-title">Featured Collection</h2>
      <article class="featured-card">
        <img src="https://images.unsplash.com/photo-1495020689067-958852a7765e?w=1600&q=80" alt="Featured menswear collection">
        <div class="featured-content">
          <p>Editor's pick</p>
          <h3>Seasonal wardrobe essentials with elevated tailoring</h3>
          <a routerLink="/shop">Explore the collection</a>
        </div>
      </article>
    </section>

    <section class="container collection-section">
      <h2 class="section-title">Featured Collections</h2>
      <div class="collection-grid">
        @for (tile of collections; track tile.title) {
          <article class="collection-tile">
            <img [src]="tile.image" [alt]="tile.title">
            <div class="collection-overlay">
              <div>
                <p>{{ tile.label }}</p>
                <h3>{{ tile.title }}</h3>
              </div>
            </div>
          </article>
        }
      </div>
    </section>

    <section class="container">
      <h2 class="section-title">Why Choose Men's Threads</h2>
      <div class="feature-grid">
        @for (feature of features; track feature.title) {
          <article class="feature-card">
            <span class="feature-icon">{{ feature.icon }}</span>
            <h3>{{ feature.title }}</h3>
            <p>{{ feature.copy }}</p>
          </article>
        }
      </div>
    </section>

    <section class="badge-strip container">
      <div>Free shipping</div>
      <div>Easy returns</div>
      <div>Secure checkout</div>
      <div>Fit guarantee</div>
      <div>Made in India</div>
    </section>

    <section class="container newsletter-panel">
      <div class="newsletter-card">
        <div>
          <p class="eyebrow">Stay in the loop</p>
          <h2>Get 10% off your first order</h2>
          <p>Subscribe for early access to new drops, curated offers, and exclusive Atelier updates.</p>
        </div>
        <form class="newsletter-form">
          <input type="email" placeholder="Enter your email address">
          <button type="button" class="btn btn-primary">Subscribe</button>
        </form>
      </div>
    </section>

    <section class="reviews-marquee">
      <div class="container">
        <h2 class="section-title">What Our Customers Say</h2>
        <p class="review-subtitle">Join thousands of gentlemen wearing Atelier</p>
      </div>
      <div class="marquee-container">
        @for (review of duplicatedReviews; track $index) {
          <article class="review-card">
            <div class="rating">★★★★★</div>
            <p>"{{ review.copy }}"</p>
            <strong>{{ review.name }}</strong>
          </article>
        }
      </div>
    </section>

    <footer class="footer">
      <div class="container footer-grid">
        <div>
          <p class="footer-title">Atelier Headquarters</p>
          <p>123 Fashion Tech Boulevard<br>Suite 400<br>Chennai, India</p>
        </div>
        <div>
          <p class="footer-title">Explore</p>
          <a routerLink="/landing">Landing</a>
          <a routerLink="/shop">Shop</a>
          <a routerLink="/login">Account</a>
        </div>
        <div>
          <p class="footer-title">Support</p>
          <a>Terms</a>
          <a>Privacy</a>
          <a>Shipping</a>
        </div>
        <div>
          <p class="footer-title">Contact</p>
          <p>support&#64;mensthreads.com<br>+91 98765 43210</p>
          <p>Mon-Sat: 10am-7pm</p>
        </div>
      </div>
      <div class="footer-bottom">&copy; 2026 Men's Threads Co. All Rights Reserved.</div>
    </footer>
  `
})
export class LandingComponent {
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

  readonly features = [
    { icon: '✓', title: 'Curated luxury essentials', copy: 'Designed for confident wear and effortless wardrobe elevation.' },
    { icon: '⚡', title: 'Fast checkout', copy: 'Secure payment and quick delivery make shopping smooth every time.' },
    { icon: '🔒', title: 'Trusted experience', copy: 'Every order is backed by customer-first support and transparent returns.' }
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
