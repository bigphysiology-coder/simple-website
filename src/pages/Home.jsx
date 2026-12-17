import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import About from '../components/About'
import Teaching from '../components/Teaching'
import Research from '../components/Research'
import Publications from '../components/Publications'
import Experience from '../components/Experience'
import Qualifications from '../components/Qualifications'
import Achievements from '../components/Achievements'
import Conferences from '../components/Conferences'
import AcademicProfiles from '../components/AcademicProfiles'
import Contact from '../components/Contact'
import Footer from '../components/Footer'

export default function Home() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-navy focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-white focus:shadow-float"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <Hero />
        <About />
        <Teaching />
        <Research />
        <Publications />
        <Experience />
        <Qualifications />
        <Achievements />
        <Conferences />
        <AcademicProfiles />
        <Contact />
      </main>

      <Footer />
    </>
  )
}
