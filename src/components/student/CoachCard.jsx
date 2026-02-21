const CoachCard = ({ coach, onBookNow }) => {
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <span key={`full-${i}`} className="text-yellow-400">
          ★
        </span>
      );
    }
    if (hasHalfStar) {
      stars.push(
        <span key="half" className="text-yellow-400">
          ★
        </span>
      );
    }
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <span key={`empty-${i}`} className="text-gray-300">
          ★
        </span>
      );
    }
    return stars;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
      {/* Header with photo */}
      <div className="relative">
        <div className="h-24 bg-gradient-to-r from-blue-500 to-purple-600"></div>
        <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
          <img
            src={coach.photo}
            alt={coach.name}
            className="w-24 h-24 rounded-full border-4 border-white object-cover"
            onError={(e) => {
              e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                coach.name
              )}&size=96&background=3b82f6&color=fff`;
            }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="pt-14 px-6 pb-6">
        {/* Name and Country */}
        <div className="text-center mb-4">
          <h3 className="text-xl font-bold text-gray-800">{coach.name}</h3>
          <p className="text-sm text-gray-500">{coach.country} • {coach.experience}</p>
        </div>

        {/* Rating */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="flex">{renderStars(coach.rating)}</div>
          <span className="text-sm font-medium text-gray-700">{coach.rating}</span>
          <span className="text-sm text-gray-500">({coach.reviewCount} reviews)</span>
        </div>

        {/* Languages */}
        <div className="flex items-center justify-center gap-2 mb-4">
          {coach.languages.map((lang) => (
            <span
              key={lang}
              className="px-3 py-1 bg-emerald-50 text-emerald-700 text-sm rounded-full"
            >
              {lang}
            </span>
          ))}
        </div>

        {/* Bio */}
        <p className="text-sm text-gray-600 text-center mb-4 line-clamp-3">{coach.bio}</p>

        {/* Specializations */}
        <div className="flex flex-wrap justify-center gap-2 mb-4">
          {coach.specializations.map((spec) => (
            <span
              key={spec}
              className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md"
            >
              {spec}
            </span>
          ))}
        </div>

        {/* Availability */}
        <div className="flex items-center justify-center gap-2 mb-4 text-sm text-gray-500">
          <span>🕐</span>
          <span>
            {coach.availability
              .map((a) => a.charAt(0).toUpperCase() + a.slice(1))
              .join(', ')}
          </span>
        </div>

        {/* Price and Book Button */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div>
            <p className="text-2xl font-bold text-emerald-600">{coach.pricePerSession}</p>
            <p className="text-xs text-gray-500">credits/session</p>
          </div>
          <button
            onClick={() => onBookNow(coach)}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors shadow-md"
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default CoachCard;
