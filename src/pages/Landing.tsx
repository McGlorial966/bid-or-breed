import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useAuth } from '@/context/AuthContext';
import {
  ShieldCheck, Gavel, PlayCircle, MessageCircle, BadgeCheck, Wallet,
  Check, ArrowRight, FileCheck, Users, Star,
} from 'lucide-react';

const features = [
  { icon: BadgeCheck, title: 'Verified Breeder Profiles', text: 'Business pages with credentials, breeds, services and full animal histories.' },
  { icon: Gavel, title: 'Live Timed Auctions', text: 'Real-time bidding, auto-bids, outbid alerts and fair closing rules.' },
  { icon: Wallet, title: 'Escrow-Protected Payments', text: 'Funds are held safely until the animal is delivered and confirmed.' },
  { icon: PlayCircle, title: 'Video Discovery Feed', text: 'A personalised feed of breeder videos and posts from people you follow.' },
  { icon: MessageCircle, title: 'Direct Messaging', text: 'Chat with breeders, send inquiries and book visits in one place.' },
  { icon: FileCheck, title: 'Health & Lineage Records', text: 'Vaccination records, breed info and documents on every listing.' },
];

const tiers = [
  {
    name: 'Explorer', price: '$0', period: '/month', desc: 'For buyers and animal lovers getting started.',
    features: ['Browse all animals & breeders', 'Send inquiries & book visits', 'Direct messaging', 'Watch live auctions', 'Social feed & community'],
    cta: 'Start Free', to: '/signup', highlight: false,
  },
  {
    name: 'Professional Bidder', price: '$100', period: '/month', desc: 'For serious buyers who bid at auctions.',
    features: ['Everything in Explorer', 'Unlimited auction bidding', 'Bidder Dashboard', 'Escrow dispute protection', 'Priority outbid alerts', 'Verified bidder badge'],
    cta: 'Become a Bidder', to: '/signup', highlight: true,
  },
  {
    name: 'Verified Breeder', price: 'Up to 15%', period: ' commission', desc: 'No monthly fee — pay only when you sell.',
    features: ['Verified business profile', 'Unlimited animal listings', 'Host timed auctions', 'Inquiry & visit management', 'Breeder Dashboard & stats'],
    cta: 'List as a Breeder', to: '/signup', highlight: false,
  },
];

const faqs = [
  { q: 'How does escrow protect me?', a: 'When you win or buy, your payment is held securely. The breeder is only paid once delivery is confirmed, and disputes are reviewed by our trust team.' },
  { q: 'What does the breeder commission cover?', a: 'Breeders pay up to 15% commission only on successful sales. There are no listing or monthly fees.' },
  { q: 'Can I cancel my Bidder subscription?', a: 'Yes. You can cancel any time from your profile and keep access until the end of your billing period.' },
  { q: 'How are breeders verified?', a: 'Breeders submit identity and business documents, which our team reviews before a verified badge is shown.' },
];

const Landing = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Bid & Breed — Verified Animal Marketplace & Live Auctions';
  }, []);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link to="/" className="text-xl font-bold">
            Bid <span className="text-bidbreed-purple">&</span> Breed
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <button onClick={() => scrollTo('features')} className="hover:text-foreground">Features</button>
            <button onClick={() => scrollTo('how')} className="hover:text-foreground">How it works</button>
            <button onClick={() => scrollTo('pricing')} className="hover:text-foreground">Pricing</button>
            <button onClick={() => scrollTo('faq')} className="hover:text-foreground">FAQ</button>
          </nav>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Button onClick={() => navigate('/feed')} className="bg-bidbreed-purple hover:bg-bidbreed-purple/90 text-primary-foreground">
                Open App <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            ) : (
              <>
                <Button variant="ghost" onClick={() => navigate('/login')}>Sign in</Button>
                <Button onClick={() => navigate('/signup')} className="bg-bidbreed-purple hover:bg-bidbreed-purple/90 text-primary-foreground">Get Started</Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-bidbreed-purple/15 via-background to-background" />
        <div className="container relative mx-auto px-4 py-20 md:py-28 text-center">
          <Badge variant="secondary" className="mb-6">Escrow-protected • Verified breeders</Badge>
          <h1 className="mx-auto max-w-3xl text-4xl md:text-6xl font-bold tracking-tight">
            The trusted marketplace for <span className="text-bidbreed-purple">verified breeders</span> and live animal auctions
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Discover healthy animals with full records, bid in real time, chat directly with breeders and pay safely through escrow.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
            <Button size="lg" onClick={() => navigate(isAuthenticated ? '/feed' : '/signup')} className="bg-bidbreed-purple hover:bg-bidbreed-purple/90 text-primary-foreground">
              {isAuthenticated ? 'Enter the App' : 'Get Started Free'}
            </Button>
            <Button size="lg" variant="outline" onClick={() => scrollTo('pricing')}>See Pricing</Button>
          </div>
          <div className="mt-12 grid grid-cols-3 max-w-xl mx-auto gap-4 text-sm">
            {[['100%', 'Escrow protected'], ['Verified', 'Breeder network'], ['24/7', 'Live auctions']].map(([v, l]) => (
              <div key={l}>
                <div className="text-2xl font-bold">{v}</div>
                <div className="text-muted-foreground">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Everything you need in one platform</h2>
          <p className="mt-3 text-muted-foreground">Built for buyers, bidders and professional breeders.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="transition-shadow hover:shadow-lg">
              <CardContent className="p-6">
                <div className="mb-4 inline-flex rounded-lg bg-bidbreed-purple/10 p-3">
                  <Icon className="h-6 w-6 text-bidbreed-purple" />
                </div>
                <h3 className="font-semibold text-lg">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-muted/40 py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-center text-3xl md:text-4xl font-bold mb-12">How it works</h2>
          <div className="grid gap-8 md:grid-cols-4">
            {[
              { icon: Users, t: 'Create an account', d: 'Sign up free as a buyer, bidder or breeder.' },
              { icon: Star, t: 'Discover', d: 'Browse listings, breeder pages and the video feed.' },
              { icon: Gavel, t: 'Bid or inquire', d: 'Join live auctions or message breeders directly.' },
              { icon: ShieldCheck, t: 'Pay safely', d: 'Escrow releases funds only after delivery.' },
            ].map(({ icon: Icon, t, d }, i) => (
              <div key={t} className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-bidbreed-purple text-primary-foreground">
                  <Icon className="h-6 w-6" />
                </div>
                <div className="text-xs font-semibold text-muted-foreground">STEP {i + 1}</div>
                <h3 className="mt-1 font-semibold">{t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Simple, transparent pricing</h2>
          <p className="mt-3 text-muted-foreground">Start free. Upgrade when you're ready to bid or sell.</p>
        </div>
        <div className="grid gap-6 lg:grid-cols-3 max-w-6xl mx-auto">
          {tiers.map((tier) => (
            <Card key={tier.name} className={`relative flex flex-col ${tier.highlight ? 'border-2 border-bidbreed-purple shadow-xl lg:scale-105' : ''}`}>
              {tier.highlight && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-bidbreed-purple text-primary-foreground">Most Popular</Badge>
              )}
              <CardHeader>
                <CardTitle>{tier.name}</CardTitle>
                <p className="text-sm text-muted-foreground">{tier.desc}</p>
                <div className="pt-4">
                  <span className="text-4xl font-bold">{tier.price}</span>
                  <span className="text-muted-foreground">{tier.period}</span>
                </div>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col">
                <ul className="space-y-3 flex-1">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 mt-0.5 text-bidbreed-purple shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
                <Button
                  className={`mt-6 w-full ${tier.highlight ? 'bg-bidbreed-purple hover:bg-bidbreed-purple/90 text-primary-foreground' : ''}`}
                  variant={tier.highlight ? 'default' : 'outline'}
                  onClick={() => navigate(isAuthenticated ? '/feed' : tier.to)}
                >
                  {tier.cta}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-muted/40 py-20">
        <div className="container mx-auto max-w-3xl px-4">
          <h2 className="text-center text-3xl md:text-4xl font-bold mb-10">Frequently asked questions</h2>
          <Accordion type="single" collapsible>
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} value={`f${i}`}>
                <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl md:text-4xl font-bold">Ready to find your next champion?</h2>
        <p className="mt-3 text-muted-foreground">Join breeders and buyers trading with confidence.</p>
        <Button size="lg" className="mt-8 bg-bidbreed-purple hover:bg-bidbreed-purple/90 text-primary-foreground" onClick={() => navigate(isAuthenticated ? '/feed' : '/signup')}>
          {isAuthenticated ? 'Open the App' : 'Create Free Account'}
        </Button>
      </section>

      <footer className="border-t py-8">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4 px-4 text-sm text-muted-foreground">
          <div>© {new Date().getFullYear()} Bid & Breed. All rights reserved.</div>
          <div className="flex gap-4">
            <button onClick={() => scrollTo('pricing')} className="hover:text-foreground">Pricing</button>
            <Link to="/login" className="hover:text-foreground">Sign in</Link>
            <Link to="/signup" className="hover:text-foreground">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
