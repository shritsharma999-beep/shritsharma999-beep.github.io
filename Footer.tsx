import { useState } from 'react';
import { Check, Instagram, Mail, MessageCircle, X } from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import { buildRouteHash, type PageRoute } from '../utils/router';
import { validateNewsletterEmail } from '../utils/storeLogic';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [policyModal, setPolicyModal] = useState<'shipping' | 'breakage' | null>(null);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateNewsletterEmail(email)) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    setEmailError('');
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#e1523c] text-[#fbf6de]">
      {/* Main Footer & Newsletter */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4">
            <div className="inline-flex flex-col items-center leading-none">
              <span className="inline-flex items-center leading-none">
                <span className="font-script text-[40px] font-bold leading-[0.85] text-[#fbf6de]">
                  Clay Vibes
                </span>
                <svg
                  viewBox="0 0 34 26"
                  fill="none"
                  aria-hidden="true"
                  className="w-6 h-[18px] -ml-1 -mt-1.5 text-[#fbf6de] shrink-0"
                >
                  <path
                    d="M13.0 5.8C11.9 2.6 7.5 2.8 7.1 6.1C6.7 9.2 10.9 12.1 13.1 13.5C15.4 11.7 19.2 8.4 18.7 5.4C18.2 2.5 14.4 2.7 13.0 5.8Z"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M0.5 21.4C8.5 19.6 20.5 16.8 29.8 19.8C31.2 20.3 31.6 21.5 30.8 22.3"
                    stroke="#fbf6de"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="inline-flex items-center gap-2 mt-1.5 ml-6">
                <span className="w-3.5 h-[1px] bg-[#fbf6de]/70 shrink-0" aria-hidden="true" />
                <span className="font-crest text-[10px] font-semibold uppercase tracking-[0.24em] text-[#fbf6de]">
                  BY TAVISHI
                </span>
                <span className="w-3.5 h-[1px] bg-[#fbf6de]/70 shrink-0" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 text-sm text-[#fbf6de]/85 leading-relaxed max-w-xs">
              {STORE_CONFIG.tagline}. Crafted in {STORE_CONFIG.brandOrigin}.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href={`mailto:${STORE_CONFIG.supportEmail}`}
                aria-label={`Email ${STORE_CONFIG.brandName}`}
                className="w-9 h-9 rounded-full border border-[#fbf6de]/40 flex items-center justify-center text-[#fbf6de] hover:bg-[#fbf6de] hover:text-[#e1523c] transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
              <a
                href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                className="w-9 h-9 rounded-full border border-[#fbf6de]/40 flex items-center justify-center text-[#fbf6de] hover:bg-[#fbf6de] hover:text-[#e1523c] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href="#top"
                aria-label={`Follow ${STORE_CONFIG.instagramHandle} on Instagram`}
                className="w-9 h-9 rounded-full border border-[#fbf6de]/40 flex items-center justify-center text-[#fbf6de] hover:bg-[#fbf6de] hover:text-[#e1523c] transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="md:col-span-4 grid grid-cols-2 gap-6 text-sm">
            <div>
              <p className="font-serif text-[15px] font-semibold text-[#fbf6de] mb-3">
                Information
              </p>
              <ul className="space-y-2.5 text-xs text-[#fbf6de]/85">
                <li>
                  <a
                    href={buildRouteHash({ page: 'shop', category: 'All' })}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate({ page: 'shop', category: 'All' });
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Shop All Vessels
                  </a>
                </li>
                <li>
                  <a
                    href={buildRouteHash({ page: 'build-box' })}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate({ page: 'build-box' });
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Build Your Own Box
                  </a>
                </li>
                <li>
                  <a
                    href={buildRouteHash({ page: 'bestsellers' })}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate({ page: 'bestsellers' });
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Bestsellers &amp; Gift Sets
                  </a>
                </li>
                <li>
                  <a
                    href={buildRouteHash({ page: 'our-craft' })}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate({ page: 'our-craft' });
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Our Craft Story
                  </a>
                </li>
                <li>
                  <a
                    href={buildRouteHash({ page: 'care-guide' })}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate({ page: 'care-guide' });
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Clay Care Guide
                  </a>
                </li>
                <li>
                  <a
                    href={buildRouteHash({ page: 'track-orders' })}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate({ page: 'track-orders' });
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Your Orders
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-serif text-[15px] font-semibold text-[#fbf6de] mb-3">
                Support
              </p>
              <ul className="space-y-2.5 text-xs text-[#fbf6de]/85">
                <li>
                  <button
                    type="button"
                    onClick={() => setPolicyModal('shipping')}
                    className="hover:text-white transition-colors text-left cursor-pointer"
                  >
                    Shipping &amp; Packaging
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setPolicyModal('breakage')}
                    className="hover:text-white transition-colors text-left cursor-pointer"
                  >
                    100% Breakage Policy
                  </button>
                </li>
                <li>
                  <a
                    href={`mailto:${STORE_CONFIG.supportEmail}`}
                    className="hover:text-white transition-colors"
                  >
                    Bulk &amp; Wedding Gifting
                  </a>
                </li>
                <li>
                  <a
                    href={buildRouteHash({ page: 'admin' })}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate({ page: 'admin' });
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Admin Panel
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Newsletter Signup */}
          <div className="md:col-span-4">
            <p className="font-serif text-[15px] font-semibold text-[#fbf6de] mb-2">
              Be the first to know about drops!
            </p>
            <p className="text-xs text-[#fbf6de]/85 leading-relaxed mb-4">
              Receive early previews before our small-batch kiln openings and seasonal
              care letters.
            </p>

            {subscribed ? (
              <div
                data-testid="newsletter-success"
                className="rounded-[6px] bg-[#fbf6de]/15 border border-[#fbf6de]/40 p-4 flex items-center gap-3 text-xs text-[#fbf6de] animate-fade-slide-up"
              >
                <Check className="w-4 h-4 text-[#fbf6de] shrink-0" />
                <span>
                  You’re on the kiln dispatch list. Watch your inbox for our next small
                  batch firing.
                </span>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} noValidate className="space-y-2">
                <div className="flex gap-2">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address for kiln updates
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="flex-1 min-w-0 px-4 py-2.5 rounded-[2px] bg-[#e1523c] border border-[#fbf6de]/65 text-xs text-[#fbf6de] placeholder:text-[#fbf6de]/65 focus:outline-none focus:border-[#fbf6de]"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full bg-[#fbf6de] text-[#083c5c] text-xs font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Join List
                  </button>
                </div>
                {emailError && (
                  <p className="text-xs text-[#fbf6de] pl-1 underline">{emailError}</p>
                )}
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#fbf6de]/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#fbf6de]/80">
          <p>
            © {new Date().getFullYear()} {STORE_CONFIG.brandName}. Handcrafted in India.
          </p>
          <p>All glazes certified lead-free · Zero-plastic honeycomb transit</p>
        </div>
      </div>

      {/* Policy Modal */}
      {policyModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shipping and Breakage Policy"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={() => setPolicyModal(null)}
            aria-hidden="true"
            className="absolute inset-0 bg-[#1D0B3B]/65 backdrop-blur-sm"
          />
          <div className="relative z-10 max-w-md w-full rounded-[12px] bg-[#fbf6de] text-[#083c5c] p-6 sm:p-8 shadow-2xl animate-fade-slide-up">
            <button
              type="button"
              onClick={() => setPolicyModal(null)}
              aria-label="Close policy details"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white text-[#083c5c] flex items-center justify-center hover:bg-[#e1523c] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-2xl font-semibold">
              {policyModal === 'shipping'
                ? 'Safe-Packaging & Dispatch'
                : '100% Breakage Replacement Guarantee'}
            </h3>
            <p className="mt-3 text-sm text-[#083c5c]/80 leading-relaxed">
              {policyModal === 'shipping'
                ? 'Orders ship within 48 hours in triple-layered corrugated cartons cushioned with biodegradable honeycomb kraft paper. Complimentary pan-India delivery is included with every order.'
                : 'If any clay jar, stoneware canister, or mug arrives chipped or cracked, simply share a photo on WhatsApp or email within 48 hours of delivery. We dispatch a fresh replacement at zero extra cost.'}
            </p>
            <button
              type="button"
              onClick={() => setPolicyModal(null)}
              className="mt-6 px-6 py-2.5 pravahya-btn-primary text-xs font-medium cursor-pointer"
            >
              Understood
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}
