import { NextPage } from '../components/NextPage'
import { Education } from '../sections/Education'
import { Experience } from '../sections/Experience'

export function ExperiencePage() {
  return (
    <>
      <Experience titleAs="h1" />
      <Education />
      <NextPage page="contato" />
    </>
  )
}
