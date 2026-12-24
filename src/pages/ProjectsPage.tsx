import { NextPage } from '../components/NextPage'
import { Projects } from '../sections/Projects'

export function ProjectsPage() {
  return (
    <>
      <Projects titleAs="h1" />
      <NextPage page="sobre" />
    </>
  )
}
