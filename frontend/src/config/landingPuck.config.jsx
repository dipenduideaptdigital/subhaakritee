import React from 'react';
import { puckConfig } from './puck.config';
import Footer from '../components/layout/Footer';
import LandingFooterField from '../components/admin/LandingFooterField';

export const landingPuckConfig = {
  ...puckConfig,
  root: {
    ...(puckConfig.root || {}),
    fields: {
      ...(puckConfig.root?.fields || {}),
      landingFooter: {
        type: 'custom',
        label: 'Landing footer',
        render: ({ value, onChange, readOnly }) => <LandingFooterField value={value} onChange={onChange} readOnly={readOnly} />,
      },
    },
    render: ({ children, landingFooter }) => (
      <div>
        {children}
        <Footer data={landingFooter || {}} preview />
      </div>
    ),
  },
};