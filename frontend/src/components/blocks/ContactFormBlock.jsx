import React from 'react';
import DynamicFormRenderer from '../dynamic-forms/DynamicFormRenderer';

const ContactFormBlock = ({ data, preview = false }) => (
  <section className="py-16 md:py-24 bg-zinc-950 font-sans">
    <div className="container mx-auto px-6 max-w-4xl">
      <div className="border border-zinc-800 rounded-lg p-6 md:p-12 text-white">
        <div className="mb-8">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-zinc-100 mb-4">
            {data?.formTitle || 'Get in Touch'}
          </h2>
          <p className="text-zinc-400 text-sm md:text-base leading-relaxed">
            Fill out the form below and our team will get back to you shortly.
          </p>
        </div>
        <DynamicFormRenderer formId={data?.formId} requireSelection preview={preview} dark
          submitButtonText={data?.submitButtonText} redirectPath={data?.redirectPath} />
      </div>
    </div>
  </section>
);
export default ContactFormBlock;