import { Button } from './ui/button';
import { ArrowRight, Briefcase, GraduationCap, Target, TrendingUp, Users, Award } from 'lucide-react';

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

export default function LandingPage({ onNavigate }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Target className="w-8 h-8 text-blue-600" />
              <span className="text-xl">Skill Bridge 2.0</span>
            </div>
            <div className="flex gap-4">
              <Button variant="ghost" onClick={() => onNavigate('login')}>Sign In</Button>
              <Button onClick={() => onNavigate('register')}>Get Started</Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-5xl mb-6">
            Accelerate Your <span className="text-blue-600">Career Journey</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            From Learning to Earning - One Platform
          </p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" className="gap-2" onClick={() => onNavigate('register')}>
              Get Started <ArrowRight className="w-4 h-4" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => onNavigate('login')}>
              Sign In
            </Button>
          </div>
          <p className="mt-6 text-gray-500">
            🎉 Join 10,000+ professionals who launched their careers with Skill Bridge
          </p>
        </div>
      </section>

      {/* Features Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <Briefcase className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl mb-2">Job Matching</h3>
            <p className="text-gray-600">
              AI-powered job recommendations based on your skills, experience, and career goals.
            </p>
          </div>

          <div className="bg-white p-8 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <GraduationCap className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-xl mb-2">Skill Development</h3>
            <p className="text-gray-600">
              Personalized learning paths to fill skill gaps and master in-demand technologies.
            </p>
          </div>

          <div className="bg-white p-8 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <Target className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-xl mb-2">Interview Prep</h3>
            <p className="text-gray-600">
              Practice with AI-powered mock interviews and get detailed feedback to ace real ones.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-blue-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <Users className="w-8 h-8 mx-auto mb-2" />
              <div className="text-3xl mb-1">10,000+</div>
              <div className="text-blue-100">Active Users</div>
            </div>
            <div>
              <Briefcase className="w-8 h-8 mx-auto mb-2" />
              <div className="text-3xl mb-1">5,000+</div>
              <div className="text-blue-100">Jobs Posted</div>
            </div>
            <div>
              <Award className="w-8 h-8 mx-auto mb-2" />
              <div className="text-3xl mb-1">95%</div>
              <div className="text-blue-100">Success Rate</div>
            </div>
            <div>
              <TrendingUp className="w-8 h-8 mx-auto mb-2" />
              <div className="text-3xl mb-1">$80K</div>
              <div className="text-blue-100">Avg. Salary</div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl text-center mb-12">What Our Users Say</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { name: "Sarah Chen", role: "Software Engineer", company: "Tech Corp", text: "Skill Bridge helped me transition from bootcamp to my dream job in just 3 months!" },
            { name: "Michael Rodriguez", role: "Data Scientist", company: "AI Startup", text: "The skill gap analysis feature showed me exactly what to learn. Got hired within weeks!" },
            { name: "Emily Watson", role: "Frontend Developer", company: "Design Co", text: "Mock interviews boosted my confidence. I aced every real interview afterwards!" }
          ].map((testimonial, idx) => (
            <div key={idx} className="bg-white p-6 rounded-lg shadow-sm border">
              <p className="text-gray-600 mb-4">"{testimonial.text}"</p>
              <div>
                <div>{testimonial.name}</div>
                <div className="text-sm text-gray-500">{testimonial.role} at {testimonial.company}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl mb-4">Ready to Accelerate Your Career?</h2>
          <p className="text-xl mb-8 text-blue-100">
            Join thousands of professionals who've transformed their careers
          </p>
          <Button size="lg" variant="secondary" className="gap-2" onClick={() => onNavigate('register')}>
            Get Started for Free <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-600">
          <p>© 2025 Skill Bridge 2.0. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
