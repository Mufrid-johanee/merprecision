/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { t } from '../i18n/en';
import { Search, ShieldAlert, Star, Compass, ArrowRight, Video, Calendar, UserCheck, Heart, Sparkles, Brain, Stethoscope, Quote, MessageSquare, Bot, AlertCircle } from 'lucide-react';
import { PortalLinks } from './PortalLinks';

export const LandingPage: React.FC = () => {
  const { setSelectedDoctorId, addToast, doctors } = useApp();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [userSymptomText, setUserSymptomText] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      addToast(`Searching specialists for "${searchQuery}"`, 'info');
    }
    navigate('/patient/search');
  };

  const handleQuickSpecialty = (specialty: string) => {
    addToast(`Filtering directory for ${specialty}`, 'success');
    navigate('/patient/search');
  };

  const pickDoctor = (specialty: string) => {
    const match =
      doctors.find((d) => d.specialty === specialty && d.availability === 'Available now') ??
      doctors.find((d) => d.specialty === specialty);
    return match ? `${match.name} (${match.specialty})` : `a verified ${specialty} specialist`;
  };

  const handleAiDiagnose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userSymptomText.trim()) return;
    setAiLoading(true);
    setAiResponse('');

    try {
      setTimeout(() => {
        const text = userSymptomText.toLowerCase();
        let recommendation = '';
        if (text.includes('chest') || text.includes('heart') || text.includes('palpitations')) {
          recommendation = `Warning: Thoracic symptoms detected. We recommend booking an immediate video consultation with ${pickDoctor('Cardiology')}. Rest in a calm setting.`;
        } else if (text.includes('migraine') || text.includes('headache') || text.includes('brain')) {
          recommendation = `Assessment: Recurring cranial pain. ${pickDoctor('Neurology')} can review your symptoms. Schedule a consultation from the doctor directory.`;
        } else if (text.includes('skin') || text.includes('rash') || text.includes('eczema')) {
          recommendation = `Assessment: Epidermal symptoms noted. ${pickDoctor('Dermatology')} is available for telemedicine review.`;
        } else if (text.includes('anxiety') || text.includes('stress') || text.includes('depressed')) {
          recommendation = `Support: Stress-related symptoms noted. ${pickDoctor('Psychiatry')} can provide supportive consultation online.`;
        } else {
          recommendation = `Recommendation: General wellness query. ${pickDoctor('Primary Care')} has available slots — browse doctors to book.`;
        }
        setAiResponse(recommendation);
        setAiLoading(false);
      }, 1500);
    } catch {
      setAiResponse("System busy. Please consult our primary care staff directly.");
      setAiLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f9f9ff]">
      {/* Hero Section */}
      <section className="relative min-h-[750px] lg:min-h-[820px] flex items-center bg-gradient-to-br from-[#f9f9ff] to-[#e7eeff] overflow-hidden pt-12">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="h-full w-full bg-[radial-gradient(#003d9b_1px,transparent_1px)] [background-size:24px_24px]"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10 w-full items-center">
          {/* Left Text Column */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#dfe8ff] text-[#003d9b] rounded-full w-fit border border-[#b2c5ff]/30">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-bold text-xs uppercase tracking-wider font-display">HIPAA Compliant Care</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-[#091c35] font-display leading-[1.1]">
              Precision healthcare <br />
              <span className="text-[#0052cc]">from the comfort of your home.</span>
            </h1>
            
            <p className="text-md sm:text-lg text-gray-600 max-w-xl leading-relaxed">
              Connect with board-certified specialists in minutes. MedPrecision combines advanced online monitoring technology with clinical excellence for faster, more accurate diagnoses.
            </p>

            {/* Simulated Search Bar */}
            <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3 pt-2 max-w-2xl">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Insert specialty or doctor name..."
                  className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#003d9b] text-gray-800 text-sm shadow-sm transition-all placeholder:text-gray-400"
                />
              </div>
              <button 
                type="submit"
                className="bg-[#003d9b] text-white font-bold text-sm px-8 py-4 rounded-xl shadow-lg hover:bg-[#0052cc] transform active:scale-95 transition-all text-center"
              >
                Find a Doctor
              </button>
            </form>

            {/* Overlapping Avatars Section */}
            <div className="flex items-center gap-4 pt-4">
              <div className="flex -space-x-3">
                <img 
                  className="w-10 h-10 rounded-full border-2 border-white object-cover" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuB5lgybVY1vrTbXFrHRLrpaj8xBLhyf8Q7AfWpJqKAeCIk1yS2lL4syYqKznqhEExIXBrH-bHAYXaNqADY73qbOTREDgUOKC59Q_5irnFyHyBWcgGREzq09qIBj5MzKKoPDVKEk_1d6z4daoGxxEITrAaIlZWwqEW6-ys3Ac6CUgpDPTxHl_HKhtNam9_W3CE3uIJ2xE73zvhG1246XtrDZgwj03-qG6u05v124w9IQvTezWAfRhcUI8_jlr4moRujPJEXbBZ5LARg" 
                  alt="Doctor avatar 1" 
                />
                <img 
                  className="w-10 h-10 rounded-full border-2 border-white object-cover" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuA04thyf2sU6OgjAUMXhVy91ZFt8UcukcozHKNf1obJJ-9RINK-qCng_Cb7dP2iyOkn0GrD0f-D6_O2-2RKhp3ZioLcIslwp1biazuT5OoEqeT_QMwTpatjzYLZQdmD8yca4Qj11fITrlFE_jGashTZVC0PTH-k7th7BKlNIHmhtmIkRlxOIbNlMDF_KFVLRAyw8QSJ7DpjJvedV7umOILq8l1MCjTidMDO6NEyXSPLcjI5HcpDWHy-q13DfbeSeQWNjdoc292BPgw" 
                  alt="Doctor avatar 2" 
                />
                <div className="w-10 h-10 rounded-full border-2 border-white bg-[#dfe8ff] flex items-center justify-center text-[#003d9b] text-xs font-bold">+2k</div>
              </div>
              <p className="text-xs text-gray-500 font-bold">
                Joined by <span className="text-[#0052cc]">2,000+ top-rated</span> medical specialists nationwide.
              </p>
            </div>
            
            {/* AI Assistant Banner trigger */}
            <div className="p-3 bg-white border border-gray-100 rounded-xl shadow-xs max-w-md flex items-center justify-between gap-4 mt-2">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-[#003d9b] animate-bounce" />
                <span className="text-xs text-gray-600">Unsure of symptoms? Try our smart triager.</span>
              </div>
              <button 
                onClick={() => setIsAiModalOpen(true)}
                className="text-xs font-bold text-[#003d9b] hover:underline flex items-center gap-1"
              >
                Scan <Sparkles className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Imagery Column */}
          <div className="lg:col-span-5 hidden lg:flex items-center justify-center relative">
            <div className="relative w-full aspect-square max-w-[440px]">
              <div className="absolute inset-0 bg-[#003d9b]/5 rounded-[40px] rotate-3 border border-[#003d9b]/10"></div>
              <img 
                className="relative z-10 w-full h-full object-cover rounded-[40px] shadow-2xl border border-gray-200" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDSTbHJoj9U7p1E5v9Dm2YlCzjpU1y51GmJqcsPTXgjZgrZhrvuh0t4UaTQ527BI1O--8cjeuhuLeAHjqlVyNFxoBXBMyN0Uh7EUo9Z9EuAxVNzg8-OBIZFCSdzvbk76Zc4BQmitVa9Ja7tY0yOmbSpzE5lPwyt-LJeVO1yUoHSJaNZYH-dl3F2zeTiFoQoA6jC0kbu9FMWMQ4gcFniXfamM7dX9ysXXyvey945Yi3meYvpR8itSHe3fdv9b5VBx41ugOUHvuAEVvo" 
                alt="Patient using MedPrecision on laptop" 
              />
              
              {/* Floating Live consultation badge */}
              <div className="absolute -bottom-6 -left-8 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-lg z-20 flex items-center gap-3 border border-gray-100">
                <div className="bg-[#76f3ea]/20 text-[#006f69] p-2.5 rounded-full">
                  <Video className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <p className="font-bold text-xs text-gray-900">Live Consultations</p>
                  <p className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Active now
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Step Section */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-[#091c35] font-display mb-2">
              Seamless care in three simple steps
            </h2>
            <p className="text-sm text-gray-500">
              Access prompt, reliable professional medical advice from home without the friction of conventional clinics.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="group flex flex-col items-center text-center p-6 bg-gray-50/50 rounded-2xl border border-transparent hover:border-gray-100 hover:bg-white hover:shadow-xl transition-all duration-300">
              <div className="w-16 h-16 rounded-2xl bg-[#dfe8ff] text-[#003d9b] flex items-center justify-center mb-6 group-hover:bg-[#003d9b] group-hover:text-white transition-all duration-300">
                <Search className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2 font-display">Choose Your Doctor</h3>
              <p className="text-xs text-gray-500 leading-relaxed max-w-xs">
                Browse our curated directory of board-certified specialists filterable by clinical expertise, cost, rating, or calendar availability.
              </p>
            </div>

            {/* Step 2 */}
            <div className="group flex flex-col items-center text-center p-6 bg-gray-50/50 rounded-2xl border border-transparent hover:border-gray-100 hover:bg-white hover:shadow-xl transition-all duration-300">
              <div className="w-16 h-16 rounded-2xl bg-[#dfe8ff] text-[#003d9b] flex items-center justify-center mb-6 group-hover:bg-[#003d9b] group-hover:text-white transition-all duration-300">
                <Calendar className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2 font-display">Book Instantly</h3>
              <p className="text-xs text-gray-500 leading-relaxed max-w-xs">
                Schedule secure video or audio appointments matching your schedule. Secure diagnostics and direct checkout with full insurance compatibility.
              </p>
            </div>

            {/* Step 3 */}
            <div className="group flex flex-col items-center text-center p-6 bg-gray-50/50 rounded-2xl border border-transparent hover:border-gray-100 hover:bg-white hover:shadow-xl transition-all duration-300">
              <div className="w-16 h-16 rounded-2xl bg-[#dfe8ff] text-[#003d9b] flex items-center justify-center mb-6 group-hover:bg-[#003d9b] group-hover:text-white transition-all duration-300">
                <Video className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2 font-display">Start Your Visit</h3>
              <p className="text-xs text-gray-500 leading-relaxed max-w-xs">
                Join a high-definition video consultation call directly from your portal. Discuss symptoms, receive reliable diagnostics, and receive instant digital prescriptions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Patient Testimonials */}
      <section id="testimonials" className="py-20 bg-[#f9f9ff]">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <h2 className="text-3xl font-bold text-center text-[#091c35] font-display mb-12">
            {t('landing.testimonialsTitle')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: t('landing.testimonial1Name'), text: t('landing.testimonial1Text'), stars: 5 },
              { name: t('landing.testimonial2Name'), text: t('landing.testimonial2Text'), stars: 5 },
              { name: t('landing.testimonial3Name'), text: t('landing.testimonial3Text'), stars: 4 },
            ].map((item) => (
              <div key={item.name} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < item.stars ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`}
                    />
                  ))}
                </div>
                <p className="text-sm text-gray-600 leading-relaxed mb-4">&ldquo;{item.text}&rdquo;</p>
                <p className="text-sm font-bold text-gray-900">{item.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Specialties */}
      <section className="py-20 bg-[#f9f9ff]">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
            <div className="max-w-md">
              <h2 className="text-3xl font-bold tracking-tight text-[#091c35] font-display mb-2">
                Explore Featured Specialties
              </h2>
              <p className="text-sm text-gray-500">
                Precision care across all fields of clinical medicine, powered by world-class, board-verified medical clinicians.
              </p>
            </div>
            <button 
              onClick={() => handleQuickSpecialty('Cardiology')}
              className="text-[#003d9b] font-bold text-xs flex items-center gap-1.5 hover:underline"
            >
              View all specialties
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Cardiology */}
            <div 
              onClick={() => handleQuickSpecialty('Cardiology')}
              className="group cursor-pointer overflow-hidden rounded-2xl border border-gray-100 bg-white hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="h-44 overflow-hidden relative">
                <img 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDlQaqysFLG69B3PtqknvihgKg2ZmW24Wj92pqNQWvZcmTA8k5ioZCznde9ouIFzVaHhfXhGthlNdqGPATnA6uJsttcEvkTQPUsmnWqZaRb_k4WX_kWtkI2joqEqsPnxai5Cb4BobE38oewYZ4KiTRPzuBKqFSWFcvCsdZ6q6Pp9Z3G620f5R4MwyIICuy-QAjUQSnQp61f0JWs5NSSl1YyJs4EdhHYjVZtfgecCkbP9QDGvhTMaKEdIP8Pbk8kXbzqnMgDP6QXgus" 
                  alt="Cardiology" 
                />
                <div className="absolute top-3 left-3 bg-[#ba1a1a]/15 text-[#ba1a1a] rounded-full p-1.5 backdrop-blur-xs">
                  <Heart className="w-4 h-4 fill-current" />
                </div>
              </div>
              <div className="p-5">
                <p className="text-[10px] font-bold text-gray-400 tracking-wider">CARDIOLOGY</p>
                <h4 className="text-lg font-bold text-gray-900 mb-1 font-display">Heart Health</h4>
                <p className="text-xs text-gray-500 mb-4 line-clamp-2">Preventative cardiac screenings, arrhythmia reviews, and continuous blood telemetry support.</p>
                <span className="text-xs font-bold text-[#003d9b] flex items-center gap-1 group-hover:translate-x-1 duration-200">
                  Search Cardiologists <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>

            {/* Neurology */}
            <div 
              onClick={() => handleQuickSpecialty('Neurology')}
              className="group cursor-pointer overflow-hidden rounded-2xl border border-gray-100 bg-white hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="h-44 overflow-hidden relative">
                <img 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCaRk8jDEoDooVWrl4j9R4yewtktG-9wdxtxU9hYNQvrA8n7Kse0esCvh9owNeHN-tE2lZFCnAyv9G5A5ls417l4jCuuEGxjfHqp_tOumGC7f1JZjGlYp6r28Lsd5L7Uy960wE_Dn6k82ayXVuHhWx2f2432El8oNoi0kiy52g1BgjN9j2ZT8pRxN5bNriqPMpyMYdKHN98oGqlIOHTiAY916jPRE_wBffI31ZUOUd_6vgh6ktApzIBPkC7K-ytBtUQf3enrzu6ods" 
                  alt="Neurology" 
                />
                <div className="absolute top-3 left-3 bg-indigo-550/15 text-indigo-700 rounded-full p-1.5 backdrop-blur-xs">
                  <Brain className="w-4 h-4" />
                </div>
              </div>
              <div className="p-5">
                <p className="text-[10px] font-bold text-gray-400 tracking-wider">NEUROLOGY</p>
                <h4 className="text-lg font-bold text-gray-900 mb-1 font-display">Brain &amp; Nerve</h4>
                <p className="text-xs text-gray-500 mb-4 line-clamp-2">Specialized virtual diagnostics for chronic migraine tracking, sleep cycles, and neuromuscular feedback.</p>
                <span className="text-xs font-bold text-[#003d9b] flex items-center gap-1 group-hover:translate-x-1 duration-200">
                  Search Neurologists <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>

            {/* Primary Care */}
            <div 
              onClick={() => handleQuickSpecialty('Primary Care')}
              className="group cursor-pointer overflow-hidden rounded-2xl border border-gray-100 bg-white hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="h-44 overflow-hidden relative">
                <img 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCCSg4D8jTvOUk9Zw7_H78NrgvVqNxqrVDOvOFg0UFgri9_NOlHNCo4u2GUVXYEXEG7DQOTtEX-XN1pYe5KyBZyYWt3Nk2HP7J6JB8WXgCSSdW4pIQpln2GaH1F4kk4BBT2WWQ0PQjvZvVf1jXMqp8BXjzrsJZ-2j5kysyxk0DTMLlWkPewINFX7KCCjPfF74eMl2EeiHgSBPpYCFDRoia7494XncAmbDkZrrcZWnIt6v5u4BzFJRTMiC94Cc13XfLBTqEwLH2KQ2g" 
                  alt="Primary Care" 
                />
                <div className="absolute top-3 left-3 bg-sky-500/15 text-sky-700 rounded-full p-1.5 backdrop-blur-xs">
                  <Stethoscope className="w-4 h-4" />
                </div>
              </div>
              <div className="p-5">
                <p className="text-[10px] font-bold text-gray-400 tracking-wider">PRIMARY CARE</p>
                <h4 className="text-lg font-bold text-gray-900 mb-1 font-display">General Practice</h4>
                <p className="text-xs text-gray-500 mb-4 line-clamp-2">Routine checkups, pediatric screening guidelines, chronic wellness planning, and initial triage.</p>
                <span className="text-xs font-bold text-[#003d9b] flex items-center gap-1 group-hover:translate-x-1 duration-200">
                  Search Physicians <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>

            {/* Psychiatry */}
            <div 
              onClick={() => handleQuickSpecialty('Psychiatry')}
              className="group cursor-pointer overflow-hidden rounded-2xl border border-gray-100 bg-white hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="h-44 overflow-hidden relative">
                <img 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBUryQbbPTf9RYQkdpNjsN6XG1k9TfeIKtkdoVu_wkEzWHyG7GMfiKay6wuNttAc12S0sJOPviFCxzHI7spvuHoLkL-6-WeQjEbSzvlNXA5507mbQ6in0T58eYHgyezO7_FrHe08rBaDH9n_5uk8GfrmMUVYe2zZXkwhbiaynhk93GpFqKus_4pfiIvbGUcKcGQgd_JnVWgBO-sRMYqE0JnRwbQCb55FwyzHoPGGuB_yuWIxDaGfs9B-8MIXlmyDBgGAwvlWOp8Hyc" 
                  alt="Psychiatry" 
                />
                <div className="absolute top-3 left-3 bg-emerald-500/15 text-emerald-700 rounded-full p-1.5 backdrop-blur-xs">
                  <Compass className="w-4 h-4 animate-spin-slow" />
                </div>
              </div>
              <div className="p-5">
                <p className="text-[10px] font-bold text-gray-400 tracking-wider">PSYCHIATRY</p>
                <h4 className="text-lg font-bold text-gray-900 mb-1 font-display">Mental Health</h4>
                <p className="text-xs text-gray-500 mb-4 line-clamp-2">Compassionate virtual therapy, mood mapping, anxiety cognitive counseling, and psychiatric consults.</p>
                <span className="text-xs font-bold text-[#003d9b] flex items-center gap-1 group-hover:translate-x-1 duration-200">
                  Search Psychiatrists <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white border-t border-gray-150">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-[#091c35] font-display mb-2">
              Trusted by thousands of patients
            </h2>
            <p className="text-sm text-gray-500">
              Read real logs from patients who bypassed conventional clinic queues with MedPrecision.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Review 1 */}
            <div className="bg-[#f0f3ff]/40 border border-gray-100 p-8 rounded-2xl flex flex-col justify-between shadow-xs">
              <div>
                <div className="flex gap-1 text-[#006a65] mb-5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4.5 h-4.5 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 italic text-sm leading-relaxed mb-6 font-sans">
                  "The speed and professional quality of the consultation was incredible. I was able to see a specialist for my migraine within 2 hours of booking."
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#dfe8ff] flex items-center justify-center font-bold text-xs text-[#003d9b]">RK</div>
                <div>
                  <p className="text-xs font-bold text-gray-950 font-display">Rural Patient, Bangladesh</p>
                  <p className="text-[10px] text-gray-400 font-semibold font-sans">Verified telemedicine user</p>
                </div>
              </div>
            </div>

            {/* Review 2 */}
            <div className="bg-[#f0f3ff]/40 border border-gray-100 p-8 rounded-2xl flex flex-col justify-between shadow-xs">
              <div>
                <div className="flex gap-1 text-[#006a65] mb-5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4.5 h-4.5 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 italic text-sm leading-relaxed mb-6 font-sans">
                  "MedPrecision solved the anxiety of waiting weeks for an appointment. The interface is clean, secure, and the doctors are truly world-class."
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#dfe8ff] flex items-center justify-center font-bold text-xs text-[#003d9b]">MK</div>
                <div>
                  <p className="text-xs font-bold text-gray-950 font-display">Marcus Knight</p>
                  <p className="text-[10px] text-gray-400 font-semibold font-sans">Verified Patient</p>
                </div>
              </div>
            </div>

            {/* Review 3 */}
            <div className="bg-[#f0f3ff]/40 border border-gray-100 p-8 rounded-2xl flex flex-col justify-between shadow-xs">
              <div>
                <div className="flex gap-1 text-[#006a65] mb-5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4.5 h-4.5 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 italic text-sm leading-relaxed mb-6 font-sans">
                  "As a busy professional, this is the future of healthcare. High-trust, accurate, and completely HIPAA compliant. Highly recommend."
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#dfe8ff] flex items-center justify-center font-bold text-xs text-[#003d9b]">DR</div>
                <div>
                  <p className="text-xs font-bold text-gray-950 font-display">David Rivera</p>
                  <p className="text-[10px] text-gray-400 font-semibold font-sans">Business Executive</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-16 bg-[#f9f9ff]">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="bg-[#003d9b] rounded-3xl p-8 sm:p-12 md:p-16 flex flex-col items-center text-center text-white shadow-2xl overflow-hidden relative border border-[#dfe8ff]/10">
            {/* Overlay grid */}
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <div className="h-full w-full bg-[radial-gradient(#ffffff_1.5px,transparent_1.5px)] [background-size:24px_24px]"></div>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight mb-4 relative z-10">
              Ready to prioritize your health?
            </h2>
            <p className="text-[#c4d2ff] sm:text-md text-sm mb-8 max-w-xl relative z-10 leading-relaxed">
              Join thousands of verified patients receiving expert telemetry assessments and clinical care without the hassle of traditional waiting rooms.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 relative z-10 w-full justify-center max-w-md">
              <button 
                onClick={() => navigate('/patient/search')}
                className="bg-white text-[#003d9b] hover:bg-gray-100 font-bold px-8 py-3.5 rounded-xl transition-all shadow-md text-sm"
              >
                Get Started Now
              </button>
              <button 
                onClick={() => {
                  addToast('Downloading MedPrecision client installer...', 'info');
                }}
                className="border border-white/30 bg-white/5 backdrop-blur-md hover:bg-white/10 text-white font-bold px-8 py-3.5 rounded-xl transition-all text-sm"
              >
                Download App
              </button>
            </div>
          </div>
        </div>
      </section>

      <PortalLinks />

      {/* Smart Triage Modal (Mock Assistant) */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#091c35]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-[#003d9b] p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5" />
                <h3 className="font-bold font-display text-sm tracking-tight flex items-center gap-1.5">
                  MedPrecision Clinical Triager <Sparkles className="w-3.5 h-3.5" />
                </h3>
              </div>
              <button 
                onClick={() => {
                  setIsAiModalOpen(false);
                  setUserSymptomText('');
                  setAiResponse('');
                }} 
                className="text-white hover:text-gray-200 focus:outline-none font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-start gap-2.5 p-3 bg-blue-50/50 rounded-xl border border-blue-100 text-[#003d9b]">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed">
                  Describe symptoms (e.g., chest discomfort, chronic migraines, epidermal rashes). Real-time triage links you to relevant board-certified medical specialists.
                </p>
              </div>

              <form onSubmit={handleAiDiagnose} className="space-y-4">
                <textarea
                  value={userSymptomText}
                  onChange={(e) => setUserSymptomText(e.target.value)}
                  placeholder="Describe your physical symptoms here..."
                  className="w-full p-4 border border-gray-200 rounded-xl bg-gray-50/30 text-xs focus:ring-2 focus:ring-[#003d9b] focus:outline-none min-h-[100px] resize-none text-gray-800"
                ></textarea>
                <button
                  type="submit"
                  disabled={aiLoading || !userSymptomText.trim()}
                  className="w-full py-3 bg-[#0d56d0] text-white rounded-xl text-xs font-bold hover:bg-[#0052cc] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {aiLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Evaluating symptom maps...
                    </>
                  ) : (
                    "Analyze Symptoms"
                  )}
                </button>
              </form>

              {aiResponse && (
                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 animate-in fade-in duration-300">
                  <p className="text-xs font-bold text-emerald-800 mb-1 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" /> Triaged Advisor Recommendation:
                  </p>
                  <p className="text-xs text-gray-700 leading-relaxed">{aiResponse}</p>
                  
                  {/* Shortcut matching doctor booking */}
                  <div className="mt-3 flex gap-2">
                    <button 
                      onClick={() => {
                        setIsAiModalOpen(false);
                        setUserSymptomText('');
                        setAiResponse('');
                        navigate('/patient/search');
                      }}
                      className="text-xs bg-emerald-600 text-white font-bold px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition-colors"
                    >
                      Search Specialty Doctors
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Persistent floating AI Action button */}
      <button 
        onClick={() => setIsAiModalOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-[#003d9b] hover:bg-[#0052cc] text-white p-4 rounded-full shadow-2xl transform hover:scale-110 active:scale-95 transition-all outline-none"
        title="AI Symptom Assistant"
      >
        <MessageSquare className="w-6 h-6 animate-pulse" />
      </button>
    </div>
  );
};
