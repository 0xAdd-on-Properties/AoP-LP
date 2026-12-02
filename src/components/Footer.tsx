import React from 'react';
import NewsletterForm from './NewsletterForm';
import Link from 'next/link';
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Mail,
  Phone,
  MapPin,
  ArrowRight
} from 'lucide-react';

const Footer = () => {
  const footerLinks = {
    "Properties": [
      "Buy Properties",
      "Rent Properties",
      "Earthships",
      "Mandala Homes",
      "Manduva Homes",
      "Eco Communes",
      "Virtual Tours",
      "Top Builders",
      "Top Architects",
      "Hire Skilled Trades",
      "Mortgage Financing"
    ],
    "Marketplace": [
      "Sustainable Materials",
      "Renewable Energy",
      "Water Systems", 
      "Smart Home Tech",
      "Urban Gardens",
      "Waste Management"
    ],
    "Technologies": [
      "3D Printed Construction",
      "Bio Pools & Gardens",
      "Carbon Sink Creation",
      "Agroforestry Systems",
      "Smart Climate Control",
      "Asset Tokenization",
      "Sustainable Architecture",
      "Web3 Integration"
    ],
    "Company": [
      "About Us",
      "Our Vision",
      "Careers",
      "Join as a Provider",
      "Research & Development",
      "Sustainability Report"
    ]
  };

  const linkHrefs: Record<string, string> = {
    "Top Builders": "/aop",
    "Top Architects": "/architects",
    "Hire Skilled Trades": "/services",
    "Join as a Provider": "/signup",
    "Mortgage Financing": "/mortgage-financing",
    "Buy Properties": "/buy",
    "Rent Properties": "/rent",
    "Earthships": "/earthships",
    "Mandala Homes": "/mandala-homes",
    "Manduva Homes": "/manduva-homes",
    "Eco Communes": "/eco-communes",
    "Virtual Tours": "/virtual-tours",
    "About Us": "/about-us",
    "Our Vision": "/vision",
    "Careers": "/careers",
    "Sustainable Materials": "/materials-marketplace",
    "Renewable Energy": "/sustainable-systems-marketplace",
    "Water Systems": "/sustainable-systems-marketplace",
    "Smart Home Tech": "/smart-apartments",
    "Urban Gardens": "/ecozones",
    "Waste Management": "/sustainable-systems-marketplace",
    "3D Printed Construction": "/simple-3d-modelling",
    "Bio Pools & Gardens": "/ecozones",
    "Carbon Sink Creation": "/ecozones",
    "Agroforestry Systems": "/ecozones",
    "Smart Climate Control": "/sustainable-systems-marketplace",
    "Asset Tokenization": "/asset-tokenization",
    "Sustainable Architecture": "/ecoprops",
    "Web3 Integration": "/web3",
    "Research & Development": "/sustainable-technologies-marketplace",
    "Sustainability Report": "/vision",
  };

  // Add real profile URLs here to show the icons; with none set the row stays hidden
  // rather than showing links that go nowhere.
  const socialLinks: { icon: React.ReactNode; href: string; name: string }[] = [
    // { icon: <Instagram className="w-5 h-5" />, href: "https://instagram.com/<handle>", name: "Instagram" },
    // { icon: <Linkedin className="w-5 h-5" />, href: "https://linkedin.com/company/<handle>", name: "LinkedIn" },
  ];

  return (
    <footer className="bg-[#0a0a0a] border-t border-white/10">
      {/* Newsletter Section */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4">
              Stay updated with sustainable living
            </h3>
            <p className="text-white/60 text-base sm:text-lg mb-8">
              Get the latest updates on sustainable properties, new technologies, and eco-friendly solutions delivered to your inbox.
            </p>

            <NewsletterForm />
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Brand Section */}
          <div className="sm:col-span-2 lg:col-span-2 min-w-0">
            <div className="flex items-center gap-3 mb-6">
              <img src="/brand/logo.webp" alt="Add On Properties" className="w-10 h-10 rounded-xl object-cover" />
              <div>
                <h2 className="text-xl font-bold text-white">
                  Add On Properties
                </h2>
                <p className="text-xs text-white/50">Sustainable Living Solutions</p>
              </div>
            </div>

            <p className="text-white/60 text-sm leading-relaxed mb-6">
              Transforming India's real estate landscape by blending ancient architectural wisdom
              with cutting-edge sustainable technologies. Making eco-friendly living accessible for all.
            </p>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3 text-white/60">
                <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="text-sm">Visakhapatnam, Andhra Pradesh, India</span>
              </div>
              <div className="flex items-center gap-3 text-white/60">
                <Mail className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="text-sm">hello@addonprop.com</span>
              </div>
              <div className="flex items-center gap-3 text-white/60">
                <Phone className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="text-sm">Naresh Kumar: +91 77023 03223</span>
              </div>
              <div className="flex items-center gap-3 text-white/60">
                <Phone className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="text-sm">Shiva Karan: +91 73820 47877</span>
              </div>
            </div>

            <div className="flex gap-2">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  className="w-9 h-9 bg-white/5 hover:bg-white/10 rounded-lg flex items-center justify-center text-white/50 hover:text-white transition-colors"
                  aria-label={social.name}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Links Sections */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category} className="min-w-0">
              <h4 className="text-white font-semibold mb-4 text-sm">{category}</h4>
              <ul className="space-y-2.5">
                {links.map((link, index) => (
                  <li key={index}>
                    <Link
                      href={linkHrefs[link] ?? "/"}
                      className="text-white/50 hover:text-white text-sm transition-colors"
                    >
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Section */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-white/50 text-sm text-center md:text-left">
              © 2025 Add On Properties. All rights reserved. Built with love by <a href="https://studio.sted.space" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300 transition-colors">Studio.sted.space</a>
            </div>

            <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
              <Link href="/privacy" className="text-white/50 hover:text-white text-sm transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-white/50 hover:text-white text-sm transition-colors">
                Terms of Service
              </Link>
              <Link href="/vision" className="text-white/50 hover:text-white text-sm transition-colors">
                Sustainability Commitment
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;