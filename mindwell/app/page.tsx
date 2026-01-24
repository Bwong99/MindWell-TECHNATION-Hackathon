import Link from "next/link"
import {
  Leaf,
  Brain,
  Heart,
  Lightbulb,
  Mountain,
  Users,
  Sparkles,
  CheckCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"

const features = [
  {
    icon: Brain,
    title: "Awareness & Monitoring",
    description: "Build insight into your patterns through thought records and mood tracking.",
  },
  {
    icon: Heart,
    title: "Emotional Regulation",
    description: "Tools like box breathing and grounding exercises to manage intense emotions.",
  },
  {
    icon: Lightbulb,
    title: "Cognitive Restructuring",
    description: "Challenge unhelpful thinking patterns with evidence-based techniques.",
  },
  {
    icon: Mountain,
    title: "Exposure & Behavioral",
    description: "Overcome fears with fear hierarchies and comfort zone challenges.",
  },
  {
    icon: Users,
    title: "Interpersonal Skills",
    description: "Improve relationships with communication scripts and boundary tools.",
  },
  {
    icon: Sparkles,
    title: "Self-Compassion & Values",
    description: "Build self-worth through gratitude, values work, and self-care.",
  },
]

const steps = [
  {
    number: 1,
    title: "Sign Up",
    description: "Create your free account in seconds.",
  },
  {
    number: 2,
    title: "Track Your Wellness",
    description: "Log moods, thoughts, and activities daily.",
  },
  {
    number: 3,
    title: "Build Healthy Habits",
    description: "Practice evidence-based exercises and watch your progress.",
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Link href="/" className="inline-flex items-center gap-2 mb-8">
            <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <Leaf size={28} />
            </div>
            <span className="text-2xl font-bold text-gray-900">MindWell</span>
          </Link>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 text-balance">
            Your Mental Wellness Journey Starts Here
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto text-pretty">
            Evidence-based exercises and AI-powered support to help you build resilience,
            manage emotions, and thrive.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-emerald-600 hover:bg-emerald-700">
              <Link href="/signup">Get Started Free</Link>
            </Button>
            <Button asChild variant="ghost" size="lg">
              <Link href="/login">Already have an account? Log in</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
            Evidence-Based Tools for Mental Wellness
          </h2>
          <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
            Access 25+ therapeutic exercises across 6 skill categories, all designed by mental health professionals.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="bg-gray-50 rounded-xl p-6 hover:bg-emerald-50 transition-colors"
                >
                  <div className="w-12 h-12 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
                    <Icon size={24} />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            How It Works
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step) => (
              <div key={step.number} className="text-center">
                <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 font-bold text-xl mx-auto mb-4">
                  {step.number}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-600 text-sm">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Trusted by Thousands
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { stat: "10,000+", label: "Active Users" },
              { stat: "500,000+", label: "Exercises Completed" },
              { stat: "4.9/5", label: "User Rating" },
            ].map((item) => (
              <div key={item.label} className="text-center">
                <div className="text-4xl font-bold text-emerald-600 mb-2">{item.stat}</div>
                <div className="text-gray-600">{item.label}</div>
              </div>
            ))}
          </div>

          <div className="mt-12 grid md:grid-cols-2 gap-6">
            {[
              {
                quote: "MindWell has transformed how I manage my anxiety. The breathing exercises are a lifesaver.",
                author: "Sarah M.",
              },
              {
                quote: "Finally, an app that uses real therapy techniques. The thought records feature is incredible.",
                author: "James K.",
              },
            ].map((testimonial) => (
              <div key={testimonial.author} className="bg-gray-50 rounded-xl p-6">
                <p className="text-gray-700 mb-4 italic">&ldquo;{testimonial.quote}&rdquo;</p>
                <div className="flex items-center gap-2">
                  <CheckCircle className="text-emerald-600" size={16} />
                  <span className="text-sm text-gray-600">Verified User - {testimonial.author}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 px-4 bg-emerald-600">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Start Your Journey Today
          </h2>
          <p className="text-emerald-100 mb-8">
            Join thousands of others building better mental health habits. It&apos;s free to get started.
          </p>
          <Button
            asChild
            size="lg"
            className="bg-white text-emerald-600 hover:bg-emerald-50"
          >
            <Link href="/signup">Create Your Free Account</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 bg-gray-900 text-gray-400">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Leaf size={20} className="text-emerald-500" />
            <span className="text-white font-semibold">MindWell</span>
          </div>
          <p>&copy; {new Date().getFullYear()} MindWell. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="#" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
