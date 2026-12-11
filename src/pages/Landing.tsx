import React, { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/context/AuthContext';
import {
  ShieldCheck, Gavel, PlayCircle, MessageCircle, BadgeCheck, Wallet,
  Check, ArrowRight, FileCheck, Users, Star, Search, Bell, Heart,
  Camera, Trophy, ClipboardCheck, HandCoins, BookOpen, Stethoscope,
} from 'lucide-react';
import woodlandHorse from '@/assets/bid-breed-woodland-horse.asset.json';

const features = [
  { icon: Gavel, title: 'Live Auctions', text: 'Participate in real-time auctions with transparent bidding.' },
  { icon: Heart, title: 'Quality Pets', text: 'Find animals and browse listings from breeders.' },
  { icon: Users, title: 'Community', text: 'Connect with fellow pet lovers and share experiences.' },
  { icon: Trophy, title: 'Rewards', text: 'Earn points and unlock rewards as you take part.' },
  { icon: Wallet, title: 'Digital Wallet', text: 'Keep track of your wallet and marketplace activity.' },
  { icon: Camera, title: 'Picture Search', text: 'Start a search from an animal photo.' },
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
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    document.title = 'Bid & Breed — Verified Animal Marketplace & Live Auctions';
  }, []);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchTerm.trim();
    navigate(query ? `/animals?search=${encodeURIComponent(query)}` : '/animals');
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between gap-4 px-4">
          <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="Bid & Breed home">
            <img
              src="/lovable-uploads/2f7aa9ba-6a0c-4911-9913-6a66835fc834.png"
              alt=""
              className="h-10 w-10 object-contain"
            />
            <span className="text-lg font-bold">Bid &amp; Breed</span>
          </Link>
          <nav className="hidden items-center gap-5 text-sm text-muted-foreground lg:flex" aria-label="Main navigation">
            <a href="#features" className="transition-colors hover:text-foreground">Features</a>
            <a href="#trust" className="transition-colors hover:text-foreground">Trust &amp; Safety</a>
            <a href="#pricing" className="transition-colors hover:text-foreground">Pricing</a>
            <a href="#faq" className="transition-colors hover:text-foreground">FAQ</a>
          </nav>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Button asChild variant="ghost" size="icon" aria-label="Browse animals" title="Browse animals">
              <Link to="/animals"><Search className="h-4 w-4" /></Link>
            </Button>
            <Button asChild variant="ghost" size="icon" aria-label="Notifications" title="Notifications">
              <Link to={isAuthenticated ? '/notifications' : '/login'}><Bell className="h-4 w-4" /></Link>
            </Button>
            <Button asChild size="sm" className="bg-brand-green text-brand-green-foreground hover:bg-brand-green/90">
              <Link to={isAuthenticated ? '/feed' : '/login'}>
                {isAuthenticated ? 'Open App' : 'Sign In'}
                {isAuthenticated && <ArrowRight className="ml-1 h-4 w-4" />}
              </Link>
            </Button>
          </div>
        </div>
        <div className="border-t bg-muted/30 px-4 py-3">
          <form onSubmit={handleSearch} className="mx-auto flex max-w-lg items-center gap-2 rounded-md border bg-background px-3 shadow-sm">
            <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              aria-label="Search animals"
              placeholder="Search pets, breeds, auctions..."
              className="h-10 border-0 px-0 shadow-none focus-visible:ring-0"
            />
            <Button type="submit" size="icon" variant="ghost" aria-label="Search listings">
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </header>

      <main>
        <section className="relative isolate flex min-h-[350px] items-center justify-center overflow-hidden md:min-h-[390px]" aria-labelledby="landing-title">
          <img
            src={woodlandHorse.url}
            alt="A healthy chestnut horse standing in a green woodland paddock"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
            fetchPriority="high"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/80 via-foreground/45 to-foreground/15" />
          <div className="mx-auto w-full max-w-3xl px-5 py-12 text-center text-background">
            <h1 id="landing-title" className="mx-auto max-w-xl text-3xl font-bold leading-tight sm:text-4xl">
              The Premier Marketplace for Breeders
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-background/90 sm:text-base">
              Discover animals, meet trusted breeders, and take part in live auctions—all in one place.
            </p>
            <div className="mx-auto mt-7 flex w-full max-w-xs flex-col gap-3">
              <Button asChild className="w-full bg-brand-green text-brand-green-foreground hover:bg-brand-green/90">
                <Link to="/auctions">Explore Auctions <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button asChild variant="secondary" className="w-full">
                <Link to={isAuthenticated ? '/community' : '/signup'}>
                  {isAuthenticated ? 'Join the Community' : 'Join Community'}
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section id="features" className="container mx-auto px-4 py-12 sm:py-16">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold sm:text-3xl">Platform Features</h2>
            <p className="mt-2 text-sm text-muted-foreground">Everything you need to connect around animal care and breeding.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <Card key={title} className="rounded-md transition-shadow hover:shadow-md">
                <CardContent className="p-5">
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-brand-green text-brand-green-foreground">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1.5 text-sm leading-5 text-muted-foreground">{text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section id="trust" className="bg-muted/30 py-12 sm:py-16">
          <div className="container mx-auto max-w-5xl px-4">
            <div className="mb-7">
              <p className="text-sm font-semibold text-brand-green">BUY WITH CONFIDENCE</p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Trust &amp; Safety Center</h2>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                Clear information and safer tools for every step of the marketplace.
              </p>
            </div>
            <Tabs defaultValue="verification" className="space-y-4">
              <TabsList className="grid h-auto w-full grid-cols-2 gap-1 sm:grid-cols-4">
                <TabsTrigger value="verification">Verification</TabsTrigger>
                <TabsTrigger value="payments">Payments</TabsTrigger>
                <TabsTrigger value="records">Animal records</TabsTrigger>
                <TabsTrigger value="community">Community</TabsTrigger>
              </TabsList>
              <Card className="rounded-md">
                <TabsContent value="verification" className="m-0 p-5 sm:p-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TrustItem icon={BadgeCheck} title="Breeder profiles" text="Review business details, specializations, breeds, and services before you reach out." />
                    <TrustItem icon={ClipboardCheck} title="Verification review" text="Breeders can submit identity and business details for account verification." />
                  </div>
                </TabsContent>
                <TabsContent value="payments" className="m-0 p-5 sm:p-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TrustItem icon={ShieldCheck} title="Escrow support" text="Eligible transactions can use escrow to help protect both sides of a sale." />
                    <TrustItem icon={HandCoins} title="Clear seller pricing" text="Breeders pay no monthly listing fee; sales are subject to commission up to 15%." />
                  </div>
                </TabsContent>
                <TabsContent value="records" className="m-0 p-5 sm:p-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TrustItem icon={Stethoscope} title="Animal details" text="Listings can include breed, vaccination status, health information, and photos." />
                    <TrustItem icon={FileCheck} title="Ownership records" text="Digital passports keep health and ownership details together for authorized owners." />
                  </div>
                </TabsContent>
                <TabsContent value="community" className="m-0 p-5 sm:p-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TrustItem icon={Users} title="Your audience, your choice" text="Choose whether a community post is public, for followers, or private." />
                    <TrustItem icon={MessageCircle} title="Direct conversations" text="Send inquiries, arrange visits, and message breeders from the platform." />
                  </div>
                </TabsContent>
              </Card>
            </Tabs>
          </div>
        </section>

        <section id="explore" className="container mx-auto px-4 py-12 sm:py-16">
          <div className="mb-8">
            <p className="text-sm font-semibold text-brand-green">A MARKETPLACE BUILT AROUND ANIMALS</p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Find your next step</h2>
            <p className="mt-2 text-sm text-muted-foreground">Browse listings, meet breeders, or get to know the community.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <ExploreCard icon={Heart} title="Find an animal" text="Browse available listings and compare breeds, details, and photos." to="/animals" action="Browse animals" />
            <ExploreCard icon={BadgeCheck} title="Meet breeders" text="Explore breeder profiles, their services, and the animals they raise." to="/breeders" action="Find breeders" />
            <ExploreCard icon={BookOpen} title="Join the community" text="Share updates, follow people, and discover conversations around pets." to="/community" action="Visit community" />
          </div>
        </section>

        <section id="how" className="border-y bg-muted/20 py-12 sm:py-16">
          <div className="container mx-auto px-4">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-bold sm:text-3xl">How it works</h2>
              <p className="mt-2 text-sm text-muted-foreground">A straightforward path from discovery to your next connection.</p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: Users, title: 'Create an account', text: 'Join as a buyer, bidder, or breeder.' },
                { icon: Search, title: 'Explore', text: 'Browse animals, breeder profiles, and auctions.' },
                { icon: MessageCircle, title: 'Connect', text: 'Ask questions, arrange visits, or place a bid.' },
                { icon: ShieldCheck, title: 'Move forward', text: 'Use the available marketplace tools to support your transaction.' },
              ].map(({ icon: Icon, title, text }, index) => (
                <div key={title} className="text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-green text-brand-green-foreground">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="text-xs font-semibold text-muted-foreground">STEP {index + 1}</p>
                  <h3 className="mt-1 font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="container mx-auto px-4 py-12 sm:py-16">
          <div className="mb-9 text-center">
            <p className="text-sm font-semibold text-brand-green">PLANS FOR EVERY KIND OF MEMBER</p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Simple, transparent pricing</h2>
            <p className="mt-2 text-sm text-muted-foreground">Start free. Choose a paid option when you’re ready to bid or sell.</p>
          </div>
          <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-3">
            {tiers.map((tier) => (
              <Card key={tier.name} className={`relative flex flex-col rounded-md ${tier.highlight ? 'border-brand-green shadow-md' : ''}`}>
                {tier.highlight && (
                  <Badge className="absolute right-4 top-4 bg-brand-green text-brand-green-foreground">Most Popular</Badge>
                )}
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl">{tier.name}</CardTitle>
                  <p className="min-h-10 text-sm text-muted-foreground">{tier.desc}</p>
                  <div className="pt-2">
                    <span className="text-3xl font-bold">{tier.price}</span>
                    <span className="ml-1 text-sm text-muted-foreground">{tier.period}</span>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col">
                  <ul className="flex-1 space-y-3">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-green" aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    asChild
                    variant={tier.highlight ? 'default' : 'outline'}
                    className={`mt-6 w-full ${tier.highlight ? 'bg-brand-green text-brand-green-foreground hover:bg-brand-green/90' : ''}`}
                  >
                    <Link to={isAuthenticated ? '/feed' : tier.to}>{tier.cta}</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section id="faq" className="bg-muted/30 py-12 sm:py-16">
          <div className="container mx-auto max-w-3xl px-4">
            <div className="mb-7 text-center">
              <h2 className="text-2xl font-bold sm:text-3xl">Frequently asked questions</h2>
              <p className="mt-2 text-sm text-muted-foreground">A little more about joining Bid &amp; Breed.</p>
            </div>
            <Accordion type="single" collapsible>
              {faqs.map((faq, index) => (
                <AccordionItem key={faq.q} value={`faq-${index}`}>
                  <AccordionTrigger className="text-left">{faq.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <section className="container mx-auto px-4 py-14 text-center sm:py-16">
          <div className="mx-auto max-w-2xl">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-green text-brand-green-foreground">
              <Heart className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-bold sm:text-3xl">Find your place in Bid &amp; Breed</h2>
            <p className="mt-2 text-sm text-muted-foreground">Connect with breeders, discover animals, and be part of a community that cares.</p>
            <Button asChild className="mt-6 bg-brand-green text-brand-green-foreground hover:bg-brand-green/90">
              <Link to={isAuthenticated ? '/feed' : '/signup'}>
                {isAuthenticated ? 'Open the App' : 'Create a Free Account'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t py-7">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 text-sm text-muted-foreground sm:flex-row">
          <Link to="/" className="flex items-center gap-2 font-semibold text-foreground">
            <img src="/lovable-uploads/2f7aa9ba-6a0c-4911-9913-6a66835fc834.png" alt="" className="h-7 w-7 object-contain" />
            Bid &amp; Breed <span className="font-normal text-muted-foreground">© {new Date().getFullYear()}</span>
          </Link>
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#pricing" className="hover:text-foreground">Pricing</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
            <Link to={isAuthenticated ? '/feed' : '/login'} className="hover:text-foreground">{isAuthenticated ? 'Open App' : 'Sign in'}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

const TrustItem = ({ icon: Icon, title, text }: { icon: React.ElementType; title: string; text: string }) => (
  <div className="flex items-start gap-3">
    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-green/10 text-brand-green">
      <Icon className="h-4 w-4" aria-hidden="true" />
    </div>
    <div>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm leading-5 text-muted-foreground">{text}</p>
    </div>
  </div>
);

const ExploreCard = ({
  icon: Icon,
  title,
  text,
  to,
  action,
}: {
  icon: React.ElementType;
  title: string;
  text: string;
  to: string;
  action: string;
}) => (
  <Card className="rounded-md transition-shadow hover:shadow-md">
    <CardContent className="flex h-full flex-col p-5">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-brand-green text-brand-green-foreground">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1.5 flex-1 text-sm leading-5 text-muted-foreground">{text}</p>
      <Button asChild variant="link" className="mt-3 h-auto justify-start p-0 text-brand-green">
        <Link to={to}>{action}<ArrowRight className="ml-1 h-4 w-4" /></Link>
      </Button>
    </CardContent>
  </Card>
);

export default Landing;
