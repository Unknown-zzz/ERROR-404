import React from 'react';
import Header from './Header';
import Hero from './Hero';
import Properties from './Properties';
import Services from './Services';
import Sellers from './Sellers';
import Testimonials from './Testimonials';
import Contact from './Contact';
import Footer from './Footer';
import ChatAssistant from './ChatAssustant';

function HomePage() {
  return (
    <div className="App">
      <Header />
      <Hero />
      <Properties />
      <Services />
      <Sellers />
      <Testimonials />
      <Contact />
      <Footer />
      <ChatAssistant />
    </div>
  );
}

export default HomePage;