import React from 'react';
import LandingHero from '../components/LandingHero';
import Lifecycle from '../components/Lifecycle';
import WhoFor from '../components/WhoFor';
import PartnerCta from '../components/PartnerCta';
import MoreFromAop from '../components/MoreFromAop';

// Main landing for addonproperties.com: the whole property lifecycle, kept short.
// The eco story (sustainable homes, technologies, principles) lives on AoP Eco at /eco.
const Landing = () => (
  <>
    <LandingHero />
    <Lifecycle />
    <WhoFor />
    <PartnerCta />
    <MoreFromAop />
  </>
);

export default Landing;
