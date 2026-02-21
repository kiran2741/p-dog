import { Link, useNavigate } from 'react-router-dom';
import logoPng from '../../logo.png';

const CoachRegister = () => {
  const navigate = useNavigate();

  const handleStartApplication = () => {
    navigate('/coach/onboarding');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-emerald-50 to-white flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 max-w-lg w-full">
        <div className="text-center mb-6">
          <Link to="/register" className="text-teal-600 hover:text-teal-800 text-sm mb-4 inline-block">
            ← Back to options
          </Link>
          <img src={logoPng} alt="Logo" className="h-16 w-auto mx-auto mb-3 object-contain" />
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center">
              <span className="text-lg">🎯</span>
            </span>
            <h2 className="text-xl font-semibold text-teal-800">Become a Coach</h2>
          </div>
        </div>

        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-5xl">🎓</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">
            Join Our Elite Teaching Team
          </h3>
          <p className="text-gray-600 mb-6">
            Becoming a coach is a comprehensive process designed to ensure 
            the highest quality learning experience for our students.
          </p>
        </div>

        <div className="bg-green-50 rounded-xl p-6 mb-6">
          <h4 className="font-semibold text-green-800 mb-4">The Onboarding Process Includes:</h4>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-sm flex-shrink-0 mt-0.5">
                1
              </span>
              <div>
                <p className="font-medium text-gray-800">Profile & Credentials</p>
                <p className="text-sm text-gray-600">Submit your qualifications and teaching experience</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-sm flex-shrink-0 mt-0.5">
                2
              </span>
              <div>
                <p className="font-medium text-gray-800">Language Assessment</p>
                <p className="text-sm text-gray-600">Demonstrate your language proficiency</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-sm flex-shrink-0 mt-0.5">
                3
              </span>
              <div>
                <p className="font-medium text-gray-800">Teaching Demo</p>
                <p className="text-sm text-gray-600">Showcase your teaching methodology</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-sm flex-shrink-0 mt-0.5">
                4
              </span>
              <div>
                <p className="font-medium text-gray-800">Platform Training</p>
                <p className="text-sm text-gray-600">Learn our tools and best practices</p>
              </div>
            </li>
          </ul>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <span className="text-xl">⏱️</span>
            <div>
              <p className="font-medium text-amber-800">Estimated Time: 45-60 minutes</p>
              <p className="text-sm text-amber-700">
                Please ensure you have uninterrupted time to complete the application.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleStartApplication}
          className="w-full py-4 px-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center text-lg"
        >
          <span className="mr-2">🚀</span>
          Start Application
        </button>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-green-600 hover:text-green-800 font-medium">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default CoachRegister;
