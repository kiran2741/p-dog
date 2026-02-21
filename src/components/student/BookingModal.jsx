import { useState } from 'react';

const BookingModal = ({ coach, onClose, onSelectSlot }) => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Generate calendar data
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();

    const days = [];
    // Add empty slots for days before the first day
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }
    // Add all days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const days = getDaysInMonth(currentMonth);
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isDateAvailable = (date) => {
    if (!date) return false;
    // Disable past dates
    if (date < today) return false;
    // Disable dates more than 30 days in the future
    const maxDate = new Date(today);
    maxDate.setDate(maxDate.getDate() + 30);
    if (date > maxDate) return false;
    // For demo, disable Sundays
    if (date.getDay() === 0) return false;
    return true;
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const navigateMonth = (direction) => {
    setCurrentMonth((prev) => {
      const newMonth = new Date(prev);
      newMonth.setMonth(prev.getMonth() + direction);
      return newMonth;
    });
    setSelectedDate(null);
    setSelectedSlot(null);
  };

  // Generate time slots based on coach availability
  const generateTimeSlots = () => {
    const slots = [];
    const timeRanges = {
      morning: [
        { time: '06:00 AM', available: true },
        { time: '07:00 AM', available: true },
        { time: '08:00 AM', available: false },
        { time: '09:00 AM', available: true },
        { time: '10:00 AM', available: true },
        { time: '11:00 AM', available: true },
      ],
      afternoon: [
        { time: '12:00 PM', available: true },
        { time: '01:00 PM', available: false },
        { time: '02:00 PM', available: true },
        { time: '03:00 PM', available: true },
        { time: '04:00 PM', available: true },
        { time: '05:00 PM', available: true },
      ],
      evening: [
        { time: '06:00 PM', available: true },
        { time: '07:00 PM', available: true },
        { time: '08:00 PM', available: false },
        { time: '09:00 PM', available: true },
        { time: '10:00 PM', available: true },
        { time: '11:00 PM', available: true },
      ],
    };

    coach.availability.forEach((period) => {
      slots.push(...timeRanges[period]);
    });

    return slots;
  };

  const timeSlots = selectedDate ? generateTimeSlots() : [];

  const handleConfirm = () => {
    if (selectedDate && selectedSlot) {
      onSelectSlot({
        date: selectedDate,
        time: selectedSlot,
        formattedDate: formatDate(selectedDate),
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img
                src={coach.photo}
                alt={coach.name}
                className="w-14 h-14 rounded-full border-2 border-white object-cover"
                onError={(e) => {
                  e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    coach.name
                  )}&size=56&background=3b82f6&color=fff`;
                }}
              />
              <div>
                <h2 className="text-xl font-bold">Book a Session with {coach.name}</h2>
                <p className="text-white/80">{coach.pricePerSession} credits per session</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Calendar */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Select a Date</h3>
              <div className="bg-gray-50 rounded-xl p-4">
                {/* Month Navigation */}
                <div className="flex items-center justify-between mb-4">
                  <button
                    onClick={() => navigateMonth(-1)}
                    className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    ←
                  </button>
                  <h4 className="text-lg font-semibold text-gray-800">
                    {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                  </h4>
                  <button
                    onClick={() => navigateMonth(1)}
                    className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    →
                  </button>
                </div>

                {/* Day Headers */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {dayNames.map((day) => (
                    <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {days.map((date, index) => {
                    const isAvailable = isDateAvailable(date);
                    const isSelected =
                      selectedDate &&
                      date &&
                      date.toDateString() === selectedDate.toDateString();
                    const isToday = date && date.toDateString() === today.toDateString();

                    return (
                      <button
                        key={index}
                        onClick={() => isAvailable && setSelectedDate(date)}
                        disabled={!isAvailable}
                        className={`
                          aspect-square flex items-center justify-center rounded-lg text-sm font-medium transition-all
                          ${!date ? 'invisible' : ''}
                          ${
                            isSelected
                              ? 'bg-emerald-600 text-white'
                              : isToday
                              ? 'bg-emerald-100 text-emerald-700'
                              : isAvailable
                              ? 'hover:bg-emerald-50 text-gray-700'
                              : 'text-gray-300 cursor-not-allowed'
                          }
                        `}
                      >
                        {date?.getDate()}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-4 mt-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-emerald-100 rounded"></div>
                  <span>Today</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-emerald-600 rounded"></div>
                  <span>Selected</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gray-100 rounded border border-gray-300"></div>
                  <span>Unavailable</span>
                </div>
              </div>
            </div>

            {/* Time Slots */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                {selectedDate ? `Available Times on ${formatDate(selectedDate)}` : 'Select a date first'}
              </h3>
              
              {selectedDate ? (
                <div className="space-y-2">
                  {timeSlots.map((slot, index) => (
                    <button
                      key={index}
                      onClick={() => slot.available && setSelectedSlot(slot.time)}
                      disabled={!slot.available}
                      className={`
                        w-full p-4 rounded-lg text-left font-medium transition-all flex items-center justify-between
                        ${
                          selectedSlot === slot.time
                            ? 'bg-emerald-600 text-white'
                            : slot.available
                            ? 'bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-700'
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }
                      `}
                    >
                      <span className="flex items-center gap-3">
                        <span className="text-lg">🕐</span>
                        {slot.time}
                      </span>
                      {!slot.available && (
                        <span className="text-xs px-2 py-1 bg-gray-200 text-gray-500 rounded">
                          Booked
                        </span>
                      )}
                      {selectedSlot === slot.time && (
                        <span className="text-white">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="bg-gray-50 rounded-xl p-8 text-center">
                  <div className="text-4xl mb-4">📅</div>
                  <p className="text-gray-600">Please select a date from the calendar to view available time slots</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 bg-gray-50">
          <div className="flex items-center justify-between">
            <div>
              {selectedDate && selectedSlot && (
                <p className="text-gray-700">
                  <span className="font-medium">Selected:</span>{' '}
                  {formatDate(selectedDate)} at {selectedSlot}
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={!selectedDate || !selectedSlot}
                className={`px-6 py-2.5 rounded-lg font-medium transition-colors ${
                  selectedDate && selectedSlot
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                Continue to Confirm
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingModal;
