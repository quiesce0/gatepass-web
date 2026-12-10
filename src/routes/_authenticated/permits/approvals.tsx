import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/permits/approvals')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_authenticated/permits/approvals"!</div>
}
