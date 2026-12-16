import { About } from '../sections/About'
import { Contact } from '../sections/Contact'
import { Education } from '../sections/Education'
import { Experience } from '../sections/Experience'
import { Hero } from '../sections/Hero'
import { Highlights } from '../sections/Highlights'
import { Projects } from '../sections/Projects'
import { Skills } from '../sections/Skills'

export function HomePage() {
  return (
    <>
      <Hero />
      <Highlights />
      <Projects />
      <About />
      <Experience />
      <Skills />
      <Education />
      <Contact />
    </>
  )
}
