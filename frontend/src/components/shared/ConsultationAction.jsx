import React from 'react';
import { Link } from 'react-router-dom';

export default function ConsultationAction({ onOpenQuote, className, children }) {
  if (onOpenQuote) {
    return <button type="button" onClick={onOpenQuote} className={className}>{children}</button>;
  }

  return <Link to="/contact" className={className}>{children}</Link>;
}
