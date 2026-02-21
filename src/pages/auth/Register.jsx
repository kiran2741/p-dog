import { Link } from 'react-router-dom';
import logoPng from '../../logo.png';

const Register = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-emerald-50 to-white flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 max-w-2xl w-full">
        <div className="text-center mb-8">
          <img src={logoPng} alt="Logo" className="h-20 w-auto mx-auto mb-4 object-contain" />
          <p className="text-gray-600">English • Public Speaking • Business Excellence</p>
        </div>

        <h2 className="text-2xl font-semibold text-gray-800 mb-2 text-center">
          How do you want to join?
        </h2>
        <p className="text-gray-600 text-center mb-8">
          Choose the option that best describes you
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Student Option */}
          <Link
            to="/register/student"
            className="group relative bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-200 hover:border-emerald-400 rounded-xl p-6 transition-all duration-300 hover:shadow-lg"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <span className="text-3xl">📚</span>
              </div>
              <h3 className="text-xl font-semibold text-emerald-800 mb-2">Student</h3>
              <p className="text-sm text-gray-600">
                Master English, public speaking, and presentation skills with expert coaching
              </p>
            </div>
            <div className="mt-4 text-center">
              <span className="inline-block px-4 py-2 bg-emerald-500 text-white text-sm font-medium rounded-lg group-hover:bg-emerald-600 transition-colors">
                Start Learning
              </span>
            </div>
          </Link>

          {/* Coach Option */}
          <Link
            to="/register/coach"
            className="group relative bg-teal-50 hover:bg-teal-100 border-2 border-teal-200 hover:border-teal-400 rounded-xl p-6 transition-all duration-300 hover:shadow-lg"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-teal-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <span className="text-3xl">🎯</span>
              </div>
              <h3 className="text-xl font-semibold text-teal-800 mb-2">Coach</h3>
              <p className="text-sm text-gray-600">
                Guide professionals in developing communication and presentation excellence
              </p>
            </div>
            <div className="mt-4 text-center">
              <span className="inline-block px-4 py-2 bg-teal-500 text-white text-sm font-medium rounded-lg group-hover:bg-teal-600 transition-colors">
                Apply to Teach
              </span>
            </div>
          </Link>

          {/* Mentor Option */}
          <Link
            to="/register/mentor"
            className="group relative bg-cyan-50 hover:bg-cyan-100 border-2 border-cyan-200 hover:border-cyan-400 rounded-xl p-6 transition-all duration-300 hover:shadow-lg"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-cyan-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <span className="text-3xl">🌟</span>
              </div>
              <h3 className="text-xl font-semibold text-cyan-800 mb-2">Mentor</h3>
              <p className="text-sm text-gray-600">
                Share your expertise and help learners achieve their goals
              </p>
            </div>
            <div className="mt-4 text-center">
              <span className="inline-block px-4 py-2 bg-cyan-500 text-white text-sm font-medium rounded-lg group-hover:bg-cyan-600 transition-colors">
                Become a Mentor
              </span>
            </div>
          </Link>
        </div>

        <div className="mt-8 text-center">
          <p className="text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-emerald-600 hover:text-emerald-800 font-medium">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
