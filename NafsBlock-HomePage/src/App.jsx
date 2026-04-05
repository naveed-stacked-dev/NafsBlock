import React from 'react'
import './App.css'

import Navbar from './components/Navbar';
import CursorDot from './components/CursorDot';
import Footer from './components/Footer';
import WelcomePopup from './components/WelcomePopup';
import Home from './Home';

export default function App() {
  return (
    <>
      <CursorDot />
      <WelcomePopup />
      <Navbar />
      <Home />
      <Footer />
    </>
  );
}
