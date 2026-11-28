import React from 'react';
import Banner from '../components/Home/Banner';
import Hero from '../components/Home/Hero';
import Feautres from '../components/Home/Feautres';
import Testimonials from '../components/Home/Testimonials';
import CallToAction from '../components/Home/CallToAction';
import Footer from '../components/Home/Footer'

const Home = () => {
  return (
    <div>
      <Banner/>
      <Hero/>
      <Feautres/>
      <Testimonials/>
      <CallToAction/>
      <Footer/>
    </div>
  );
}

export default Home;
