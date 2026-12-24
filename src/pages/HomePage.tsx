import { NextPage } from '../components/NextPage'
import { Hero } from '../sections/Hero'
import { Highlights } from '../sections/Highlights'

export function HomePage() {
  return (
    <>
      <Hero />
      <Highlights />
      <NextPage page="projetos" />
    </>
  )
}
