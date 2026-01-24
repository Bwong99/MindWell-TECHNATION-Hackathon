import Link from "next/link"

/**
 * LANDING PAGE TEMPLATE
 * 
 * Placeholder Structure:
 * - [HERO_SECTION]: Main headline, subheadline, CTA buttons
 * - [FEATURES_SECTION]: 6 feature cards (one per skill category)
 * - [HOW_IT_WORKS_SECTION]: 3-step process
 * - [SOCIAL_PROOF_SECTION]: Testimonials placeholder
 * - [FINAL_CTA_SECTION]: Repeat signup CTA
 * - [FOOTER]: Copyright and links
 */
export default function LandingPageTemplate() {
  return (
    <div className="min-h-screen">
      {/* [HERO_SECTION] */}
      <section className="bg-gradient-to-br from-emerald-50 to-teal-50 py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          {/* Logo placeholder */}
          <div className="w-16 h-16 bg-gray-300 mx-auto mb-8 rounded-xl flex items-center justify-center text-xs text-gray-500">
            logo.svg
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            [HEADLINE_TEXT]
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            [SUBHEADLINE_TEXT]
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/signup" 
              className="bg-emerald-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-emerald-700 transition-colors"
            >
              [PRIMARY_CTA_TEXT]
            </Link>
            <Link 
              href="/login" 
              className="text-emerald-600 px-8 py-3 font-medium hover:text-emerald-700"
            >
              [SECONDARY_CTA_TEXT]
            </Link>
          </div>
        </div>
      </section>

      {/* [FEATURES_SECTION] */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            [FEATURES_TITLE]
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-gray-50 rounded-xl p-6">
                <div className="w-12 h-12 bg-gray-300 rounded-lg mb-4 flex items-center justify-center text-xs text-gray-500">
                  icon
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">[FEATURE_{i}_TITLE]</h3>
                <p className="text-gray-600 text-sm">[FEATURE_{i}_DESCRIPTION]</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* [HOW_IT_WORKS_SECTION] */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            [HOW_IT_WORKS_TITLE]
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 font-bold text-xl mx-auto mb-4">
                  {i}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">[STEP_{i}_TITLE]</h3>
                <p className="text-gray-600 text-sm">[STEP_{i}_DESCRIPTION]</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* [SOCIAL_PROOF_SECTION] */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-12">[TESTIMONIALS_TITLE]</h2>
          <p className="text-gray-500">[TESTIMONIALS_PLACEHOLDER]</p>
        </div>
      </section>

      {/* [FINAL_CTA_SECTION] */}
      <section className="py-20 px-4 bg-emerald-600">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">[FINAL_CTA_TITLE]</h2>
          <p className="text-emerald-100 mb-8">[FINAL_CTA_SUBTITLE]</p>
          <Link 
            href="/signup" 
            className="bg-white text-emerald-600 px-8 py-3 rounded-lg font-medium hover:bg-emerald-50 transition-colors inline-block"
          >
            [FINAL_CTA_BUTTON]
          </Link>
        </div>
      </section>

      {/* [FOOTER] */}
      <footer className="py-8 px-4 bg-gray-900 text-gray-400">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p>&copy; {new Date().getFullYear()} [COMPANY_NAME]. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-white">[FOOTER_LINK_1]</Link>
            <Link href="#" className="hover:text-white">[FOOTER_LINK_2]</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
