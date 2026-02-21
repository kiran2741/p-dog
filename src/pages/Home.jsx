import { Link } from 'react-router-dom';
import logoPng from '../logo.png';

const Home = () => {
  const features = [
    {
      icon: '�️',
      title: 'Public Speaking',
      description: 'Master the art of public speaking with expert coaching, confidence building, and real-world practice sessions.',
    },
    {
      icon: '💼',
      title: 'Business Excellence',
      description: 'Develop executive presence, leadership communication, and professional presentation skills for career advancement.',
    },
    {
      icon: '🎯',
      title: 'Presentation Skills',
      description: 'Create compelling presentations, engage your audience, and deliver impactful pitches with confidence.',
    },
    {
      icon: '🗣️',
      title: 'English Fluency',
      description: 'Achieve professional English proficiency with personalized coaching and AI-powered feedback.',
    },
  ];

  const stats = [
    { value: '10K+', label: 'Professionals Trained' },
    { value: '500+', label: 'Expert Coaches' },
    { value: '150+', label: 'Companies' },
    { value: '95%', label: 'Success Rate' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-emerald-50">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <img src={logoPng} alt="Logo" className="h-12 w-auto object-contain" />
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-600 hover:text-emerald-600 transition-colors">Features</a>
              <a href="#about" className="text-gray-600 hover:text-emerald-600 transition-colors">About</a>
              <a href="#contact" className="text-gray-600 hover:text-emerald-600 transition-colors">Contact</a>
              <Link 
                to="/login" 
                className="text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
              >
                Sign In
              </Link>
              <Link 
                to="/register" 
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-lg font-medium transition-all transform hover:scale-105 shadow-md"
              >
                Get Started
              </Link>
            </div>
            {/* Mobile menu button */}
            <div className="md:hidden">
              <Link 
                to="/login" 
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium shadow-md"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-800 leading-tight">
                Speak with{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">
                  Confidence
                </span>
                <br />
                <span className="text-3xl sm:text-4xl lg:text-5xl">Lead with Impact</span>
              </h1>
              <p className="mt-6 text-xl text-gray-600 leading-relaxed">
                Join thousands of professionals who transformed their careers through our proven 
                coaching methodology. Master English fluency, captivate any audience, and unlock 
                leadership opportunities you never thought possible.
              </p>
              <div className="mt-4 flex items-center justify-center lg:justify-start gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1">✓ AI-Powered Learning</span>
                <span className="flex items-center gap-1">✓ Expert Coaches</span>
                <span className="flex items-center gap-1">✓ Proven Results</span>
              </div>
              <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link 
                  to="/register" 
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all transform hover:scale-105 shadow-lg shadow-emerald-600/30"
                >
                  Start Learning Free
                </Link>
                <Link 
                  to="/login" 
                  className="border-2 border-emerald-600 text-emerald-600 hover:bg-emerald-50 px-8 py-4 rounded-xl font-semibold text-lg transition-all"
                >
                  Sign In
                </Link>
              </div>
            </div>
            <div className="flex justify-center lg:justify-end">
              <div className="relative">
                <div className="absolute inset-0 bg-emerald-100 blur-3xl rounded-full"></div>
                <img 
                  src={logoPng} 
                  alt="Pedagogies Logo" 
                  className="relative w-72 h-72 sm:w-96 sm:h-96 object-contain drop-shadow-2xl animate-pulse"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-gray-200 bg-white/80">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl sm:text-5xl font-bold text-emerald-600">{stat.value}</div>
                <div className="mt-2 text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-800">
              Why Choose <span className="text-emerald-600">Pedagogies</span>?
            </h2>
            <p className="mt-4 text-xl text-gray-600 max-w-2xl mx-auto">
              Our platform combines the best of human expertise and artificial intelligence 
              to deliver an unmatched learning experience.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="bg-white border border-gray-200 rounded-2xl p-6 hover:border-emerald-400 transition-all hover:transform hover:-translate-y-2 hover:shadow-xl hover:shadow-emerald-100"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-800 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-6">
                Empowering Professional Excellence
              </h2>
              <p className="text-gray-600 text-lg leading-relaxed mb-6">
                We believe that effective communication is the cornerstone of professional success. 
                Our platform connects you with expert coaches who specialize in English fluency, 
                public speaking, and business presentation skills.
              </p>
              <p className="text-gray-600 text-lg leading-relaxed mb-8">
                Whether you're preparing for a keynote speech, advancing your career, or building executive presence, 
                we provide the tools and expert guidance you need to communicate with confidence.
              </p>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2 text-emerald-600">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span>Personalized Learning</span>
                </div>
                <div className="flex items-center space-x-2 text-emerald-600">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span>24/7 AI Support</span>
                </div>
                <div className="flex items-center space-x-2 text-emerald-600">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span>Certified Coaches</span>
                </div>
              </div>
            </div>
            <div className="flex justify-center">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
                  <div className="text-3xl font-bold">4.9★</div>
                  <div className="text-sm opacity-80 mt-1">User Rating</div>
                </div>
                <div className="bg-white rounded-2xl p-6 text-gray-800 border border-gray-200 shadow-md">
                  <div className="text-3xl font-bold">1M+</div>
                  <div className="text-sm text-gray-500 mt-1">Lessons Delivered</div>
                </div>
                <div className="bg-white rounded-2xl p-6 text-gray-800 border border-gray-200 shadow-md">
                  <div className="text-3xl font-bold">150+</div>
                  <div className="text-sm text-gray-500 mt-1">Countries</div>
                </div>
                <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl p-6 text-white shadow-lg">
                  <div className="text-3xl font-bold">24/7</div>
                  <div className="text-sm opacity-80 mt-1">Support</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-emerald-600 to-emerald-700">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to Start Your Language Journey?
          </h2>
          <p className="text-xl text-emerald-100 mb-10">
            Join thousands of learners who have transformed their lives through language mastery.
          </p>
          <Link 
            to="/register" 
            className="inline-block bg-white hover:bg-gray-100 text-emerald-700 px-10 py-4 rounded-xl font-semibold text-lg transition-all transform hover:scale-105 shadow-lg"
          >
            Create Free Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-gray-50 border-t border-gray-200 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <img src={logoPng} alt="Logo" className="h-12 w-auto object-contain" />
              </div>
              <p className="text-gray-600 text-sm">
                Empowering professionals worldwide with expert coaching in communication and business excellence.
              </p>
            </div>
            <div>
              <h4 className="text-gray-800 font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-gray-600 text-sm">
                <li><a href="#" className="hover:text-emerald-600 transition-colors">For Students</a></li>
                <li><a href="#" className="hover:text-emerald-600 transition-colors">For Coaches</a></li>
                <li><a href="#" className="hover:text-emerald-600 transition-colors">For Mentors</a></li>
                <li><a href="#" className="hover:text-emerald-600 transition-colors">Enterprise</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-gray-800 font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-gray-600 text-sm">
                <li><a href="#" className="hover:text-emerald-600 transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-emerald-600 transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-emerald-600 transition-colors">Community</a></li>
                <li><a href="#" className="hover:text-emerald-600 transition-colors">API Docs</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-gray-800 font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-gray-600 text-sm">
                <li>hello@pedagogies.com</li>
                <li>+1 (555) 123-4567</li>
                <li className="flex space-x-4 pt-2">
                  <a href="#" className="text-gray-500 hover:text-emerald-600 transition-colors">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
                  </a>
                  <a href="#" className="text-gray-500 hover:text-emerald-600 transition-colors">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                  </a>
                  <a href="#" className="text-gray-500 hover:text-emerald-600 transition-colors">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-200 mt-8 pt-8 text-center text-gray-500 text-sm">
            © 2026 Pedagogies. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
