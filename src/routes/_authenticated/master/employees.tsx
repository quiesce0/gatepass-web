import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/master/employees')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_authenticated/master/employees"!</div>
}
