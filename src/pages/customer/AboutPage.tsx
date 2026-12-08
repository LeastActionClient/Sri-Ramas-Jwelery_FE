import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Scale,
  HeartHandshake,
  Award,
  Sparkles,
  CheckCircle2,
  MapPin,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { ScrollReveal, StaggerReveal, AnimatedCTA } from '@/components/motion';
import { FounderLegacySection } from '@/components/customer/FounderLegacySection';
import { BisTrustSection } from '@/components/customer/BisTrustSection';
import { AppPromotionSection } from '@/components/customer/AppPromotionSection';
import { SEO } from '@/components/common/SEO';

const JOURNEY_MILESTONES = [
  {
    year: '1987',
    title: 'Started in Thanjavur',
    description:
      'Sri Ramas Jewellery began its journey in 1987 with a simple promise: honest jewellery, fair weights, and warm hospitality for every family.',
  },
  {
    year: 'Trust Across Generations',
    title: 'Growing with Families',
    description:
      'From weddings and baby naming ceremonies to festive gifting, parents, children, and grandchildren have returned to us for generations.',
  },
  {
    year: 'BIS 916 Hallmark',
    title: '100% Certified Quality',
    description:
      'Every gold ornament follows Government-approved BIS hallmarking standards, ensuring clear purity and peace of mind with every purchase.',
  },
  {
    year: 'Today',
    title: 'Traditional Trust, Modern Convenience',
    description:
      'Alongside our showroom in Thanjavur, customers can check daily live gold and silver rates, explore DigiGold, DigiSilver, and Savings Schemes online and on our mobile app.',
  },
];

const CORE_VALUES = [
  {
    icon: ShieldCheck,
    title: 'Purity First',
    description:
      'Every gold ornament is BIS 916 hallmarked and checked for exact quality so you buy with complete peace of mind.',
  },
  {
    icon: Scale,
    title: 'Honest Pricing',
    description:
      'We follow today’s live bullion rates and show exact gross weight, net weight, stone weight, and wastage clearly before billing.',
  },
  {
    icon: HeartHandshake,
    title: 'Personal Care',
    description:
      'Our experienced showroom team listens to your needs and guides you without rush—whether you are choosing bridal sets or everyday gifts.',
  },
];

const WHY_CHOOSE_POINTS = [
  {
    title: 'Trusted Since 1987',
    description: 'Over four decades of honest service and lasting family relationships in Thanjavur.',
  },
  {
    title: 'Clear Weight & Purity Details',
    description: 'Exact weight readings and clear wastage information shared openly for every piece.',
  },
  {
    title: 'Handpicked Collections',
    description: 'Traditional temple jewellery, bridal sets, daily-wear ornaments, diamond designs, and pooja silverware.',
  },
  {
    title: 'Flexible Savings Options',
    description: 'Plan ahead easily through our monthly jewellery savings schemes, DigiGold, and DigiSilver programmes.',
  },
  {
    title: 'Showroom Support Anytime',
    description: 'Direct assistance in person at South East Rampart, Thanjavur, as well as on phone and WhatsApp.',
  },
  {
    title: 'Official Mobile App',
    description: 'Stay updated with live rates, collections, and savings details directly on Android and iPhone.',
  },
];

export const AboutPage: React.FC = () => {
  return (
    <div className="w-full bg-[#FAF6EE] text-stone-800">
      <SEO
        title="About Us — Trusted Since 1987 | Sri Ramas Jewellery"
        description="Learn about Sri Ramas Jewellery, Thanjavur—trusted since 1987 for BIS 916 hallmarked gold, silver, honest pricing, and caring showroom service."
        canonical="https://sriramasjewellery.com/about"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'About Us', path: '/about' },
        ]}
      />

      {/* 1. ABOUT SRI RAMAS JEWELLERY — HERO & OVERVIEW */}
      <section className="relative overflow-hidden bg-[#1A0307] text-gold-100 py-14 sm:py-20 lg:py-24 border-b-2 border-[#C49A3A]/40">
        {/* Background Hero Artwork */}
        <div className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden">
          <img
            src="/images/about-hero-bg.jpg"
            alt="Sri Ramas Jewellery Traditional Heritage"
            className="w-full h-full object-cover object-right sm:object-center opacity-90"
          />
          {/* Subtle readability scrim on the left while preserving temple jewellery on the right */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(22, 3, 7, 0.88) 0%, rgba(36, 5, 11, 0.72) 48%, rgba(22, 3, 7, 0.25) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1A0307]/80 via-transparent to-[#1A0307]/40"
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl text-center lg:text-left mx-auto lg:mx-0 space-y-6">
            <ScrollReveal variant="fade-up" immediate>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-400/20 border border-gold-400/45 text-[#FCE7B2] text-xs font-bold uppercase tracking-widest backdrop-blur-xs">
                <Award className="w-3.5 h-3.5 text-gold-400" />
                <span>Trusted Since 1987 • Thanjavur</span>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="fade-up" delay={60}>
              <h1
                className="font-serif text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#FCE7B2] tracking-wide leading-tight"
                style={{
                  textShadow: '0 4px 18px rgba(0, 0, 0, 0.9), 0 2px 6px rgba(0, 0, 0, 0.8)',
                }}
              >
                About Sri Ramas Jewellery
              </h1>
            </ScrollReveal>

            <ScrollReveal variant="fade-up" delay={100}>
              <p
                className="text-sm sm:text-base lg:text-lg text-gold-100/95 leading-relaxed font-light"
                style={{
                  textShadow: '0 2px 10px rgba(0, 0, 0, 0.85)',
                }}
              >
                Since 1987, Sri Ramas Jewellery has been a trusted family jeweller in Thanjavur. Built on purity in gold, honesty in pricing, and personal care, we craft and curate timeless jewellery for weddings, festivals, and everyday moments.
              </p>
            </ScrollReveal>

            <ScrollReveal variant="fade-up" delay={140}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                <div className="rounded-2xl bg-[#1A0307]/70 backdrop-blur-xs border border-[#C49A3A]/45 px-4 py-3.5 text-center lg:text-left">
                  <span className="block font-serif text-xl sm:text-2xl font-extrabold text-[#FCE7B2]">
                    Since 1987
                  </span>
                  <span className="text-xs text-gold-200/90">Serving Families With Trust</span>
                </div>
                <div className="rounded-2xl bg-[#1A0307]/70 backdrop-blur-xs border border-[#C49A3A]/45 px-4 py-3.5 text-center lg:text-left">
                  <span className="block font-serif text-xl sm:text-2xl font-extrabold text-[#FCE7B2]">
                    BIS 916
                  </span>
                  <span className="text-xs text-gold-200/90">100% Certified Hallmarked Gold</span>
                </div>
                <div className="rounded-2xl bg-[#1A0307]/70 backdrop-blur-xs border border-[#C49A3A]/45 px-4 py-3.5 text-center lg:text-left">
                  <span className="block font-serif text-xl sm:text-2xl font-extrabold text-[#FCE7B2]">
                    Thanjavur
                  </span>
                  <span className="text-xs text-gold-200/90">South East Rampart Showroom</span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Founder Story & Cultural Roots */}
      <FounderLegacySection />

      {/* 2. OUR JOURNEY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <ScrollReveal variant="fade-up">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#8C6018]">
              <Clock className="w-3.5 h-3.5" />
              <span>Milestones Since 1987</span>
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#380711]">
              Our Journey
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-stone-600 leading-relaxed">
              Every step of our growth has been shaped by the trust of our customers and our dedication to fair, dependable jewellery craft.
            </p>
          </div>
        </ScrollReveal>

        <StaggerReveal staggerMs={80} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {JOURNEY_MILESTONES.map((step, index) => (
            <div
              key={step.year}
              className="bg-white rounded-2xl border border-[#E5D2B8] p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-3 hover:border-[#C49A3A] transition-colors"
            >
              <div className="space-y-2.5">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#380711] text-[#FCE7B2] text-xs font-bold tracking-wide">
                  {index + 1}. {step.year}
                </span>
                <h3 className="font-serif text-lg font-bold text-[#380711]">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </StaggerReveal>
      </section>

      {/* 3. OUR VALUES */}
      <section className="bg-white border-y border-[#E5D2B8] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <ScrollReveal variant="fade-up">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#8C6018]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>What We Stand For</span>
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#380711]">
                Our Values
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-stone-600 leading-relaxed">
                Three simple principles guide everything we design, display, and deliver at our showroom.
              </p>
            </div>
          </ScrollReveal>

          <StaggerReveal staggerMs={90} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CORE_VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="rounded-2xl border border-[#E5D2B8] bg-[#FFFDF8] p-6 sm:p-7 space-y-3 shadow-xs hover:shadow-md transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#380711] text-[#FCE7B2] flex items-center justify-center shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#380711]">
                    {val.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {val.description}
                  </p>
                </div>
              );
            })}
          </StaggerReveal>
        </div>
      </section>

      {/* 4. OUR COMMITMENT & BIS CERTIFICATION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-6 space-y-4">
        <ScrollReveal variant="fade-up">
          <div className="bg-gradient-to-br from-[#2B040A] via-[#3E0610] to-[#1D0206] text-gold-100 rounded-3xl border border-[#C49A3A]/50 p-6 sm:p-10 shadow-luxury grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-gold-300">
                Our Promise to Every Customer
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#FCE7B2]">
                Our Commitment
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-gold-100/90 leading-relaxed">
                Buying gold, silver, or diamonds is an important milestone for every family. We are committed to giving you clear product details—accurate gross weight, net weight, purity hallmarking, and transparent wastage terms—along with friendly showroom support before and long after your purchase.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
              <div className="rounded-xl bg-white/5 border border-gold-400/30 p-3.5 text-xs text-gold-100 flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-gold-400 shrink-0" />
                <span>18/995, South East Rampart, Thanjavur – 613001</span>
              </div>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#F4D98C] to-[#CAA034] text-[#380711] font-bold text-xs uppercase tracking-wider shadow-md hover:brightness-105 transition-all"
              >
                <span>Visit or Contact Showroom</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>

      <BisTrustSection />

      {/* 5. WHY CHOOSE SRI RAMAS JEWELLERY? */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <ScrollReveal variant="fade-up">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#380711]">
              Why Choose Sri Ramas Jewellery?
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-stone-600 leading-relaxed">
              Generations of customers trust us for honest craftsmanship, transparent rates, and caring service.
            </p>
          </div>
        </ScrollReveal>

        <StaggerReveal staggerMs={65} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {WHY_CHOOSE_POINTS.map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-2xl border border-[#E5D2B8] p-5 space-y-2 shadow-2xs hover:border-[#C49A3A] transition-colors"
            >
              <div className="flex items-center gap-2.5 text-[#380711]">
                <CheckCircle2 className="w-5 h-5 text-[#8C6018] shrink-0" />
                <h3 className="font-serif font-bold text-base sm:text-lg">{item.title}</h3>
              </div>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed pl-7.5">
                {item.description}
              </p>
            </div>
          ))}
        </StaggerReveal>

        {/* Subtle Mobile App Promotion */}
        <div className="pt-4">
          <AppPromotionSection variant="subtle" />
        </div>

        {/* Clean Showroom & Collections CTA */}
        <ScrollReveal variant="fade-up">
          <div className="text-center pt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <AnimatedCTA
              to="/products"
              variant="gold"
              className="px-7 py-3 rounded-full text-xs sm:text-sm uppercase tracking-wider"
            >
              <span>Explore Our Collections</span>
            </AnimatedCTA>
            <AnimatedCTA
              to="/schemes"
              variant="outline"
              className="px-7 py-3 rounded-full text-xs sm:text-sm uppercase tracking-wider"
            >
              <span>View Savings Schemes</span>
            </AnimatedCTA>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
};
