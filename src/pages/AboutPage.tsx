import { NextPage } from '../components/NextPage'
import { About } from '../sections/About'
import { Beyond } from '../sections/Beyond'
import { Skills } from '../sections/Skills'

export function AboutPage() {
  return (
    <>
      <About titleAs="h1" />
      <Skills />
      <Beyond />
      <NextPage page="experiencia" />
    </>
  )
}
