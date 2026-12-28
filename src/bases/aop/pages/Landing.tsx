import React from 'react';
import { Manrope } from 'next/font/google';
import LandingHero from '../components/LandingHero';
import TaglineReveal from '../components/TaglineReveal';
import Lifecycle from '../components/Lifecycle';
import WhoFor from '../components/WhoFor';
import PartnerCta from '../components/PartnerCta';
import OurServices from '../components/OurServices';
import MoreFromAop from '../components/MoreFromAop';

const manrope = Manrope({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-aop', display: 'swap' });

// Main landing for addonproperties.com: the whole property lifecycle, kept short.
// The eco story (sustainable homes, technologies, principles) lives on AoP Eco at /eco.
const Landing = () => (
  <div className={`${manrope.variable} aop-landing`}>
    <LandingHero />
    <Lifecycle />
    <TaglineReveal />
    <WhoFor />
    <PartnerCta />
    <OurServices />
    <MoreFromAop />
  </div>
);

export default Landing;
