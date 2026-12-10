import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/system/login-attempts')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_authenticated/system/login-attempts"!</div>
}
