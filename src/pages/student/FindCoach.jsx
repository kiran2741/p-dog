import { useState } from 'react';
import CoachCard from '../../components/student/CoachCard';
import BookingModal from '../../components/student/BookingModal';
import ConfirmationModal from '../../components/student/ConfirmationModal';
import { useStudent } from '../../context/StudentContext';

// Dummy coach data
const coachesData = [
  {
    id: 1,
    name: 'Maria Garcia',
    photo: 'https://randomuser.me/api/portraits/women/44.jpg',
    bio: 'Native Spanish speaker with 10+ years of teaching experience. Specialized in conversational Spanish and business communication.',
    rating: 4.9,
    reviewCount: 234,
    specializations: ['Conversational', 'Business', 'Grammar'],
    languages: ['Spanish', 'English'],
    pricePerSession: 25,
    availability: ['morning', 'afternoon'],
    country: 'Spain',
    experience: '10+ years',
  },
  {
    id: 2,
    name: 'Pierre Dubois',
    photo: 'https://randomuser.me/api/portraits/men/32.jpg',
    bio: 'Certified French teacher from Paris. Expert in French literature, grammar, and DELF/DALF exam preparation.',
    rating: 4.8,
    reviewCount: 189,
    specializations: ['Grammar', 'Test Prep', 'Literature'],
    languages: ['French', 'English'],
    pricePerSession: 30,
    availability: ['afternoon', 'evening'],
    country: 'France',
    experience: '8 years',
  },
  {
    id: 3,
    name: 'Yuki Tanaka',
    photo: 'https://randomuser.me/api/portraits/women/68.jpg',
    bio: 'Japanese language instructor specializing in beginners and JLPT preparation. Patient and encouraging teaching style.',
    rating: 5.0,
    reviewCount: 156,
    specializations: ['Beginners', 'Test Prep', 'Writing'],
    languages: ['Japanese', 'English'],
    pricePerSession: 35,
    availability: ['morning', 'evening'],
    country: 'Japan',
    experience: '6 years',
  },
  {
    id: 4,
    name: 'Hans Mueller',
    photo: 'https://randomuser.me/api/portraits/men/52.jpg',
    bio: 'German language expert with focus on business German and technical vocabulary. Former corporate trainer.',
    rating: 4.7,
    reviewCount: 142,
    specializations: ['Business', 'Technical', 'Conversational'],
    languages: ['German', 'English'],
    pricePerSession: 28,
    availability: ['morning', 'afternoon', 'evening'],
    country: 'Germany',
    experience: '12 years',
  },
  {
    id: 5,
    name: 'Sofia Rossi',
    photo: 'https://randomuser.me/api/portraits/women/33.jpg',
    bio: 'Passionate Italian teacher from Rome. Specializes in cultural immersion and conversational practice.',
    rating: 4.9,
    reviewCount: 98,
    specializations: ['Conversational', 'Culture', 'Beginners'],
    languages: ['Italian', 'English', 'Spanish'],
    pricePerSession: 22,
    availability: ['afternoon', 'evening'],
    country: 'Italy',
    experience: '5 years',
  },
  {
    id: 6,
    name: 'Chen Wei',
    photo: 'https://randomuser.me/api/portraits/men/45.jpg',
    bio: 'Mandarin Chinese instructor with expertise in HSK preparation and business Chinese for professionals.',
    rating: 4.8,
    reviewCount: 167,
    specializations: ['Business', 'Test Prep', 'Grammar'],
    languages: ['Chinese', 'English'],
    pricePerSession: 32,
    availability: ['morning', 'afternoon'],
    country: 'China',
    experience: '9 years',
  },
];

const specializations = [
  'All',
  'Conversational',
  'Business',
  'Grammar',
  'Test Prep',
  'Beginners',
  'Writing',
  'Literature',
  'Culture',
  'Technical',
];

const priceRanges = [
  { label: 'All Prices', min: 0, max: Infinity },
  { label: 'Under 25 Credits', min: 0, max: 24 },
  { label: '25-30 Credits', min: 25, max: 30 },
  { label: 'Over 30 Credits', min: 31, max: Infinity },
];

const availabilityOptions = [
  { value: 'all', label: 'Any Time' },
  { value: 'morning', label: 'Morning (6AM - 12PM)' },
  { value: 'afternoon', label: 'Afternoon (12PM - 6PM)' },
  { value: 'evening', label: 'Evening (6PM - 12AM)' },
];

const FindCoach = () => {
  const { credits, handleBookLesson, loading, error, clearError } = useStudent();
  
  const [filters, setFilters] = useState({
    specialization: 'All',
    priceRange: 0,
    availability: 'all',
    searchQuery: '',
  });
  const [selectedCoach, setSelectedCoach] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingStatus, setBookingStatus] = useState({ success: false, message: '' });
  
  // Use credits from context
  const userCredits = credits;

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const filteredCoaches = coachesData.filter((coach) => {
    // Filter by specialization
    if (filters.specialization !== 'All' && !coach.specializations.includes(filters.specialization)) {
      return false;
    }

    // Filter by price range
    const priceRange = priceRanges[filters.priceRange];
    if (coach.pricePerSession < priceRange.min || coach.pricePerSession > priceRange.max) {
      return false;
    }

    // Filter by availability
    if (filters.availability !== 'all' && !coach.availability.includes(filters.availability)) {
      return false;
    }

    // Filter by search query
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      return (
        coach.name.toLowerCase().includes(query) ||
        coach.bio.toLowerCase().includes(query) ||
        coach.languages.some((lang) => lang.toLowerCase().includes(query))
      );
    }

    return true;
  });

  const handleBookNow = (coach) => {
    setSelectedCoach(coach);
    setShowBookingModal(true);
  };

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
    setShowBookingModal(false);
    setShowConfirmationModal(true);
  };

  const handleConfirmBooking = async () => {
    if (!selectedCoach || !selectedSlot) return;
    
    // Clear any previous errors
    clearError();
    setBookingStatus({ success: false, message: '' });
    
    // Prepare booking data
    const bookingData = {
      coachId: selectedCoach.id,
      startTime: selectedSlot.dateTime || new Date(selectedSlot.date + 'T' + convertTo24Hour(selectedSlot.time)).toISOString(),
      duration: 60, // Default 60 minutes
      language: selectedCoach.languages[0] || 'English',
      lessonType: selectedCoach.specializations[0] || 'General',
      notes: '',
    };
    
    try {
      const result = await handleBookLesson(bookingData);
      
      if (result.success) {
        setShowConfirmationModal(false);
        setSelectedCoach(null);
        setSelectedSlot(null);
        setBookingStatus({ 
          success: true, 
          message: `Lesson booked successfully! ${result.data.billing?.creditsDeducted || selectedCoach.pricePerSession} credits deducted.` 
        });
        
        // Show success alert
        alert(`Booking confirmed! 
        
Lesson with ${selectedCoach.name}
Date: ${selectedSlot.date}
Time: ${selectedSlot.time}
Credits Deducted: ${result.data.billing?.creditsDeducted || selectedCoach.pricePerSession}
Remaining Balance: ${result.data.billing?.remainingCredits || userCredits - selectedCoach.pricePerSession}

Check your schedule for details.`);
      } else {
        // Handle specific errors
        if (result.insufficientFunds) {
          alert(`Insufficient credits! 
          
You need ${result.data?.creditsRequired || selectedCoach.pricePerSession} credits.
You have ${result.data?.currentCredits || userCredits} credits.
Please purchase ${result.data?.shortfall || (selectedCoach.pricePerSession - userCredits)} more credits.`);
        } else if (result.slotUnavailable) {
          alert('This time slot is no longer available. Please select another time.');
          setShowConfirmationModal(false);
          setShowBookingModal(true);
        } else {
          alert(`Booking failed: ${result.message}`);
        }
      }
    } catch (err) {
      console.error('Booking error:', err);
      alert('An error occurred while booking. Please try again.');
    }
  };
  
  // Helper to convert 12-hour time to 24-hour format
  const convertTo24Hour = (time12h) => {
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');
    
    if (hours === '12') {
      hours = '00';
    }
    
    if (modifier === 'PM') {
      hours = parseInt(hours, 10) + 12;
    }
    
    return `${String(hours).padStart(2, '0')}:${minutes}:00`;
  };

  const handleCancelConfirmation = () => {
    setShowConfirmationModal(false);
    setShowBookingModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Find a Coach</h1>
        <p className="text-gray-600 mt-1">
          Discover expert language coaches tailored to your learning goals
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search by name, language..."
                value={filters.searchQuery}
                onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
            </div>
          </div>

          {/* Specialization Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
            <select
              value={filters.specialization}
              onChange={(e) => handleFilterChange('specialization', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
            >
              {specializations.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
          </div>

          {/* Price Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price (Credits)</label>
            <select
              value={filters.priceRange}
              onChange={(e) => handleFilterChange('priceRange', parseInt(e.target.value))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
            >
              {priceRanges.map((range, index) => (
                <option key={range.label} value={index}>
                  {range.label}
                </option>
              ))}
            </select>
          </div>

          {/* Availability Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Availability</label>
            <select
              value={filters.availability}
              onChange={(e) => handleFilterChange('availability', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
            >
              {availabilityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filters & Results Count */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            {filters.specialization !== 'All' && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm">
                {filters.specialization}
                <button
                  onClick={() => handleFilterChange('specialization', 'All')}
                  className="hover:text-emerald-900"
                >
                  ×
                </button>
              </span>
            )}
            {filters.priceRange !== 0 && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                {priceRanges[filters.priceRange].label}
                <button
                  onClick={() => handleFilterChange('priceRange', 0)}
                  className="hover:text-green-900"
                >
                  ×
                </button>
              </span>
            )}
            {filters.availability !== 'all' && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                {availabilityOptions.find((o) => o.value === filters.availability)?.label}
                <button
                  onClick={() => handleFilterChange('availability', 'all')}
                  className="hover:text-purple-900"
                >
                  ×
                </button>
              </span>
            )}
          </div>
          <p className="text-sm text-gray-600">
            <span className="font-semibold">{filteredCoaches.length}</span> coaches found
          </p>
        </div>
      </div>

      {/* Coach Grid */}
      {filteredCoaches.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCoaches.map((coach) => (
            <CoachCard key={coach.id} coach={coach} onBookNow={handleBookNow} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No coaches found</h3>
          <p className="text-gray-600">Try adjusting your filters to see more results</p>
          <button
            onClick={() =>
              setFilters({
                specialization: 'All',
                priceRange: 0,
                availability: 'all',
                searchQuery: '',
              })
            }
            className="mt-4 px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-md"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {/* Booking Modal */}
      {showBookingModal && selectedCoach && (
        <BookingModal
          coach={selectedCoach}
          onClose={() => {
            setShowBookingModal(false);
            setSelectedCoach(null);
          }}
          onSelectSlot={handleSlotSelect}
        />
      )}

      {/* Confirmation Modal */}
      {showConfirmationModal && selectedCoach && selectedSlot && (
        <ConfirmationModal
          coach={selectedCoach}
          slot={selectedSlot}
          userCredits={userCredits}
          onConfirm={handleConfirmBooking}
          onCancel={handleCancelConfirmation}
        />
      )}
    </div>
  );
};

export default FindCoach;
