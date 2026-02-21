const ConfirmationModal = ({ coach, slot, userCredits, onConfirm, onCancel }) => {
  const hasEnoughCredits = userCredits >= coach.pricePerSession;
  const remainingCredits = userCredits - coach.pricePerSession;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-6 text-white text-center">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">💰</span>
          </div>
          <h2 className="text-xl font-bold">Confirm Your Booking</h2>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Booking Details */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-4 mb-4">
              <img
                src={coach.photo}
                alt={coach.name}
                className="w-12 h-12 rounded-full object-cover"
                onError={(e) => {
                  e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    coach.name
                  )}&size=48&background=3b82f6&color=fff`;
                }}
              />
              <div>
                <h3 className="font-semibold text-gray-800">{coach.name}</h3>
                <p className="text-sm text-gray-500">{coach.languages.join(', ')} Coach</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">📅 Date</span>
                <span className="font-medium text-gray-800">{slot.formattedDate}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">🕐 Time</span>
                <span className="font-medium text-gray-800">{slot.time}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">⏱️ Duration</span>
                <span className="font-medium text-gray-800">45 minutes</span>
              </div>
            </div>
          </div>

          {/* Credit Warning */}
          <div className={`rounded-xl p-4 mb-6 ${hasEnoughCredits ? 'bg-amber-50 border border-amber-200' : 'bg-red-50 border border-red-200'}`}>
            <div className="flex items-start gap-3">
              <span className="text-2xl">{hasEnoughCredits ? '⚠️' : '❌'}</span>
              <div>
                <h4 className={`font-semibold ${hasEnoughCredits ? 'text-amber-800' : 'text-red-800'}`}>
                  {hasEnoughCredits
                    ? `${coach.pricePerSession} Credits will be deducted from your balance`
                    : 'Insufficient Credits'}
                </h4>
                <div className="mt-2 space-y-1 text-sm">
                  <div className="flex items-center justify-between">
                    <span className={hasEnoughCredits ? 'text-amber-700' : 'text-red-700'}>
                      Current Balance:
                    </span>
                    <span className="font-semibold">{userCredits} credits</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={hasEnoughCredits ? 'text-amber-700' : 'text-red-700'}>
                      Session Cost:
                    </span>
                    <span className="font-semibold">-{coach.pricePerSession} credits</span>
                  </div>
                  <div className="border-t border-amber-200 pt-1 flex items-center justify-between">
                    <span className={hasEnoughCredits ? 'text-amber-700' : 'text-red-700'}>
                      After Booking:
                    </span>
                    <span className={`font-bold ${remainingCredits >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {remainingCredits} credits
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Cancellation Policy */}
          <div className="bg-emerald-50 rounded-lg p-3 mb-6">
            <p className="text-xs text-emerald-700">
              <span className="font-semibold">Cancellation Policy:</span> Free cancellation up to 24 hours before the session. Late cancellations will result in a 50% credit charge.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition-colors"
            >
              Go Back
            </button>
            {hasEnoughCredits ? (
              <button
                onClick={onConfirm}
                className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
              >
                Confirm Booking
              </button>
            ) : (
              <button
                onClick={() => {
                  // In real app, redirect to buy credits page
                  alert('Redirecting to purchase credits...');
                }}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors shadow-md"
              >
                Buy Credits
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
