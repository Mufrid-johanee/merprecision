/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Doctor } from '../types';
import { Search, Bolt, Heart, Star, ChevronLeft, ChevronRight, Check, Loader2 } from 'lucide-react';

export const FindDoctors: React.FC = () => {
  const { doctors, setSelectedDoctorId, addToast, refreshDoctors } = useApp();
  const navigate = useNavigate();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('All');
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [selectedAvailability, setSelectedAvailability] = useState<string>('All');
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(() => doctors.length === 0);

  const [isSpecialtyOpen, setIsSpecialtyOpen] = useState(false);
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [isAvailabilityOpen, setIsAvailabilityOpen] = useState(false);

  const specialties = ['All', 'Cardiology', 'Neurology', 'Primary Care', 'Psychiatry', 'Orthopedics', 'Dermatology'];
  const availabilities = ['All', 'Online now', 'Offline'];

  useEffect(() => {
    let cancelled = false;
    const onlineOnly = selectedAvailability === 'Online now' ? { is_online: true } : undefined;
    if (doctors.length === 0) {
      setLoading(true);
    }
    refreshDoctors(onlineOnly)
      .catch((e) => {
        if (!cancelled) {
          addToast(e instanceof Error ? e.message : 'Could not load doctors', 'error');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedAvailability, refreshDoctors]);

  // Toggle favorite state
  const toggleFavorite = (id: string, name: string) => {
    setFavorites(prev => {
      const updated = !prev[id];
      addToast(updated ? `${name} added to your favorites` : `${name} removed from your favorites`, 'info');
      return { ...prev, [id]: updated };
    });
  };

  // Filter calculations
  const filteredDoctors = useMemo(() => {
    return doctors.filter(doc => {
      const matchSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          doc.specialty.toLowerCase().includes(searchQuery.toLowerCase());
      const matchSpecialty = selectedSpecialty === 'All' || doc.specialty === selectedSpecialty;
      const matchRating = doc.rating >= selectedRating;
      const matchAvailability =
        selectedAvailability === 'All' ||
        (selectedAvailability === 'Online now' && doc.availability === 'Available now') ||
        (selectedAvailability === 'Offline' && doc.availability === 'Offline');
      return matchSearch && matchSpecialty && matchRating && matchAvailability;
    });
  }, [doctors, searchQuery, selectedSpecialty, selectedRating, selectedAvailability]);

  const handleBookNow = (doctorId: string, doctorName: string) => {
    setSelectedDoctorId(doctorId);
    navigate('/patient/booking');
    addToast(`Selected scheduling channel for ${doctorName}`, 'info');
  };

  const handleStartVirtualVisit = () => {
    addToast("Searching available on-demand specialists. Connecting to high-definition consultation tunnel...", "info");
    const activeDoc = doctors.find(d => d.availability === 'Available Today');
    if (activeDoc) {
      setSelectedDoctorId(activeDoc.id);
      navigate('/patient/booking');
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f9ff] pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Header Search Section */}
        <section className="mb-12">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#091c35] font-display mb-6">
            Find the right care for you.
          </h1>

          {/* Bento-style Search & Filter Container */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Search Box */}
            <div className="lg:col-span-8 bg-white border border-gray-100 p-4 rounded-2xl flex items-center gap-4 shadow-xs">
              <span className="p-2 bg-[#003d9b]/10 text-[#003d9b] rounded-xl">
                <Search className="w-5 h-5 stroke-[2.5]" />
              </span>
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by doctor name or specialty (e.g., Cardiology)"
                className="w-full bg-transparent border-none outline-none focus:ring-0 text-gray-800 text-sm placeholder:text-gray-400 font-display"
              />
              <button 
                onClick={() => addToast(`Refined results: ${searchQuery || 'all doctors'}`, 'success')}
                className="bg-[#003d9b] text-white px-6 py-2.5 rounded-xl font-bold text-xs shadow-md shadow-[#003d9b]/10 hover:bg-[#0052cc] transition-all"
              >
                Search
              </button>
            </div>

            {/* Quick Virtual Visit Banner card */}
            <div 
              onClick={handleStartVirtualVisit}
              className="lg:col-span-4 bg-[#76f3ea] hover:bg-[#5cdcd3] border border-[#006f69]/15 p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-300 transform hover:-translate-y-1 shadow-xs"
            >
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-[#006f69] uppercase tracking-wider">Need immediate help?</span>
                <span className="text-lg font-bold text-gray-900 font-display">Start Virtual Visit</span>
              </div>
              <span className="p-2.5 bg-[#006a65]/10 text-[#006f69] rounded-full animate-pulse">
                <Bolt className="w-5 h-5 fill-current" />
              </span>
            </div>
          </div>

          {/* Detailed Filters dropdowns with inline selection */}
          <div className="flex flex-wrap gap-3 mt-6 items-center">
            {/* Specialty Dropdown */}
            <div className="relative">
              <button 
                onClick={() => {
                  setIsSpecialtyOpen(!isSpecialtyOpen);
                  setIsRatingOpen(false);
                  setIsAvailabilityOpen(false);
                }}
                className={`flex items-center gap-1.5 px-4 py-2 bg-white border rounded-full text-xs font-bold transition-all hover:bg-gray-50 focus:outline-none ${
                  selectedSpecialty !== 'All' ? 'border-[#003d9b] text-[#003d9b]' : 'border-gray-200 text-gray-700'
                }`}
              >
                Specialty: {selectedSpecialty}
              </button>
              {isSpecialtyOpen && (
                <div className="absolute top-10 left-0 bg-white border border-gray-105 rounded-xl text-xs font-semibold py-2 w-48 shadow-lg z-30">
                  {specialties.map((spec) => (
                    <button
                      key={spec}
                      onClick={() => {
                        setSelectedSpecialty(spec);
                        setIsSpecialtyOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-[#f0f3ff] hover:text-[#003d9b] flex items-center justify-between"
                    >
                      <span>{spec}</span>
                      {selectedSpecialty === spec && <Check className="w-3.5 h-3.5 text-[#003d9b]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Availability Dropdown */}
            <div className="relative">
              <button 
                onClick={() => {
                  setIsAvailabilityOpen(!isAvailabilityOpen);
                  setIsSpecialtyOpen(false);
                  setIsRatingOpen(false);
                }}
                className={`flex items-center gap-1.5 px-4 py-2 bg-white border rounded-full text-xs font-bold transition-all hover:bg-gray-50 focus:outline-none ${
                  selectedAvailability !== 'All' ? 'border-[#003d9b] text-[#003d9b]' : 'border-gray-200 text-gray-700'
                }`}
              >
                Availability: {selectedAvailability === 'All' ? 'Any Day' : selectedAvailability.replace('Available ', '')}
              </button>
              {isAvailabilityOpen && (
                <div className="absolute top-10 left-0 bg-white border border-gray-105 rounded-xl text-xs font-semibold py-2 w-48 shadow-lg z-30">
                  {availabilities.map((avail) => (
                    <button
                      key={avail}
                      onClick={() => {
                        setSelectedAvailability(avail);
                        setIsAvailabilityOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-[#f0f3ff] hover:text-[#003d9b] flex items-center justify-between"
                    >
                      <span>{avail}</span>
                      {selectedAvailability === avail && <Check className="w-3.5 h-3.5 text-[#003d9b]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Rating Dropdown */}
            <div className="relative">
              <button 
                onClick={() => {
                  setIsRatingOpen(!isRatingOpen);
                  setIsSpecialtyOpen(false);
                  setIsAvailabilityOpen(false);
                }}
                className={`flex items-center gap-1.5 px-4 py-2 bg-white border rounded-full text-xs font-bold transition-all hover:bg-gray-50 focus:outline-none ${
                  selectedRating > 0 ? 'border-[#003d9b] text-[#003d9b]' : 'border-gray-200 text-gray-700'
                }`}
              >
                Rating: {selectedRating > 0 ? `${selectedRating}+ Stars` : 'All Ratings'}
              </button>
              {isRatingOpen && (
                <div className="absolute top-10 left-0 bg-white border border-gray-105 rounded-xl text-xs font-semibold py-2 w-48 shadow-lg z-30">
                  {[0, 4.5, 4.7, 4.9].map((rate) => (
                    <button
                      key={rate}
                      onClick={() => {
                        setSelectedRating(rate);
                        setIsRatingOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-[#f0f3ff] hover:text-[#003d9b] flex items-center justify-between"
                    >
                      <span>{rate === 0 ? 'All Ratings' : `${rate}+ Stars`}</span>
                      {selectedRating === rate && <Check className="w-3.5 h-3.5 text-[#003d9b]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Reset Filter Button */}
            {(searchQuery || selectedSpecialty !== 'All' || selectedRating > 0 || selectedAvailability !== 'All') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSpecialty('All');
                  setSelectedRating(0);
                  setSelectedAvailability('All');
                  addToast('Search parameters cleared.', 'info');
                }}
                className="text-xs font-bold text-[#ba1a1a] hover:underline px-2 cursor-pointer focus:outline-none"
              >
                Clear Filters
              </button>
            )}

            <div className="ml-auto text-xs font-semibold text-gray-500">
              Showing <span className="text-[#003d9b] font-bold">{filteredDoctors.length}</span> specialist results
            </div>
          </div>
        </section>

        {/* Results Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading && filteredDoctors.length === 0 && (
            <div className="col-span-full flex flex-col items-center py-16 text-gray-500">
              <Loader2 className="w-8 h-8 animate-spin mb-3 text-[#003d9b]" />
              <p className="text-sm font-semibold">Loading approved doctors...</p>
            </div>
          )}

          {filteredDoctors.map((doc: Doctor) => (
            <div 
              key={doc.id}
              className="bg-white border border-gray-200 rounded-2xl overflow-hidden group hover:shadow-xl hover:border-gray-300 transition-all duration-300 flex flex-col"
            >
              {/* Doctor Header Area image */}
              <div className="relative h-60 overflow-hidden bg-gray-50">
                <img 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  src={doc.avatar} 
                  alt={doc.name} 
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400";
                  }}
                />
                <div className="absolute top-4 right-4">
                  <span className="bg-[#006a65] text-white px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 shadow-lg backdrop-blur-xs">
                    <Star className="w-3 h-3 fill-current stroke-[2.5]" />
                    {doc.rating} ({doc.reviewsCount} reviews)
                  </span>
                </div>
              </div>

              {/* Doctor Details */}
              <div className="p-6 flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-xl font-bold text-gray-900 font-display transition-colors group-hover:text-[#003d9b]">
                    {doc.name}
                  </h3>
                  <button 
                    onClick={() => toggleFavorite(doc.id, doc.name)}
                    className="p-1 focus:outline-none cursor-pointer"
                  >
                    <Heart className={`w-5 h-5 ${favorites[doc.id] ? 'fill-[#ba1a1a] text-[#ba1a1a]' : 'text-gray-400 hover:text-[#ba1a1a]'}`} />
                  </button>
                </div>

                <p className="text-xs font-bold text-[#003d9b] tracking-wide uppercase mb-3">
                  {doc.specialty} • {doc.experience} yrs exp
                </p>
                
                <p className="text-xs text-gray-500 mb-4 line-clamp-3 leading-relaxed flex-grow">
                  {doc.bio}
                </p>

                <div className="flex items-center gap-2 mb-4">
                  <span className={`w-2 h-2 rounded-full ${doc.availability === 'Available now' ? 'bg-[#006a65]' : 'bg-gray-400'}`}></span>
                  <span className={`text-[11px] font-bold ${doc.availability === 'Available now' ? 'text-[#006a65]' : 'text-gray-500'}`}>
                    {doc.availability}
                  </span>
                  <span className="text-gray-300">|</span>
                  <span className="text-[11px] font-bold text-gray-500">
                    Consultation fee: <span className="text-gray-900 font-extrabold">BDT {doc.consultation_fee.toFixed(0)}</span>
                  </span>
                </div>

                <button 
                  onClick={() => handleBookNow(doc.id, doc.name)}
                  className="w-full bg-[#003d9b] hover:bg-[#0052cc] text-white py-3 rounded-xl font-bold text-xs shadow-md transition-all active:scale-[0.98] cursor-pointer"
                >
                  Book Now
                </button>
              </div>
            </div>
          ))}

          {!loading && filteredDoctors.length === 0 && (
            <div className="col-span-12 text-center py-16 bg-white border border-gray-150 rounded-2xl p-8 shadow-xs">
              <Bolt className="w-12 h-12 text-gray-300 mx-auto mb-4 stroke-1" />
              <p className="font-extrabold text-gray-900 text-lg mb-1 font-display">No doctors found</p>
              <p className="text-xs text-gray-500 mb-2">
                {doctors.length === 0
                  ? 'No admin-approved doctors in the directory yet. Doctors must register and get admin approval before appearing here.'
                  : 'Try different search keywords or reset your filters.'}
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSpecialty('All');
                  setSelectedRating(0);
                  setSelectedAvailability('All');
                }}
                className="bg-[#003d9b] text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-[#0052cc]"
              >
                Reset Search Filters
              </button>
            </div>
          )}
        </section>

        {/* Pagination indicators layout standard from references */}
        {filteredDoctors.length > 0 && (
          <div className="mt-12 flex justify-center items-center gap-4">
            <button className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition-colors focus:outline-none">
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex gap-1.5 text-xs font-bold">
              <button className="w-10 h-10 bg-[#003d9b] text-white rounded-xl focus:outline-none">1</button>
              <button className="w-10 h-10 border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 rounded-xl focus:outline-none">2</button>
              <button className="w-10 h-10 border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 rounded-xl focus:outline-none">3</button>
              <span className="flex items-end px-2 pb-2 text-gray-400 font-extrabold">...</span>
              <button className="w-10 h-10 border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 rounded-xl focus:outline-none">8</button>
            </div>
            <button className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition-colors focus:outline-none">
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
