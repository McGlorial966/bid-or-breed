
import React from 'react';
import Hero from '../components/Hero';
import FeatureCard from '../components/FeatureCard';
import TestimonialCard from '../components/TestimonialCard';
import TrustSafety from '../components/TrustSafety';
import EducationalCenter from '../components/EducationalCenter';
import BreederMatchmaking from '../components/BreederMatchmaking';
import ResponsiveLayout from '../components/ResponsiveLayout';
import GlassNavbar from '../components/GlassNavbar';
import PawTrackerMouseTracker from '../components/PawTrackerMouseTracker';
import { Gavel, Heart, Users, Trophy, Wallet, Camera } from 'lucide-react';

const Index = () => {
  const handleSearch = (query: string) => {
    console.log('Search query:', query);
    // Implement search functionality
  };

  const features = [
    {
      icon: <Gavel className="h-6 w-6" />,
      title: "Live Auctions",
      description: "Participate in real-time pet auctions with transparent bidding"
    },
    {
      icon: <Heart className="h-6 w-6" />,
      title: "Quality Pets",
      description: "Find healthy, well-bred pets from verified breeders"
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: "Community",
      description: "Connect with fellow pet lovers and share experiences"
    },
    {
      icon: <Trophy className="h-6 w-6" />,
      title: "Rewards",
      description: "Earn points and unlock exclusive discounts"
    },
    {
      icon: <Wallet className="h-6 w-6" />,
      title: "Digital Wallet",
      description: "Secure payment system with transaction history"
    },
    {
      icon: <Camera className="h-6 w-6" />,
      title: "Picture Search",
      description: "Find pets by uploading photos for visual matching"
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Dog Breeder",
      content: "Bid & Breed has revolutionized how I connect with potential pet parents. The platform is trustworthy and easy to use.",
      rating: 5
    },
    {
      name: "Mike Chen",
      role: "Pet Owner",
      content: "Found my perfect companion through the auction system. The whole process was transparent and exciting!",
      rating: 5
    },
    {
      name: "Emily Rodriguez",
      role: "Cat Lover",
      content: "The community features and rewards system make this more than just a marketplace - it's a true pet lover's platform.",
      rating: 5
    }
  ];

  return (
    <ResponsiveLayout>
      <GlassNavbar onSearch={handleSearch} />
      
      <div className="space-y-8 pb-8">
        <Hero />
        
        <section className="px-4">
          <h2 className="text-2xl font-bold text-center mb-6">Platform Features</h2>
          <div className="grid grid-cols-2 gap-4">
            {features.map((feature, index) => (
              <FeatureCard
                key={index}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
              />
            ))}
          </div>
        </section>

        <BreederMatchmaking />
        <TrustSafety />
        <EducationalCenter />

        <section className="px-4">
          <h2 className="text-2xl font-bold text-center mb-6">Interactive Paw Tracker</h2>
          <div className="max-w-4xl mx-auto">
            <PawTrackerMouseTracker />
          </div>
        </section>

        <section className="px-4">
          <h2 className="text-2xl font-bold text-center mb-6">What People Say</h2>
          <div className="space-y-4">
            {testimonials.map((testimonial, index) => (
              <TestimonialCard
                key={index}
                name={testimonial.name}
                role={testimonial.role}
                content={testimonial.content}
                rating={testimonial.rating}
              />
            ))}
          </div>
        </section>
        
        <div className="text-center text-sm text-muted-foreground py-4">
          Bid and Breed - v1.4.5
        </div>
      </div>
    </ResponsiveLayout>
  );
};

export default Index;
