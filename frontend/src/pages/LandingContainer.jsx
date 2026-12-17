import React from 'react';
import { Helmet } from 'react-helmet-async';
import Home from './Home';

const LandingContainer = () => {
  return (
    <>
      <Helmet>
        <link rel="canonical" href="https://subhaakritee.com/" />
      </Helmet>
      <Home />
    </>
  );
};

export default LandingContainer;
