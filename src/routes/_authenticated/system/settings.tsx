import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/system/settings')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_authenticated/system/settings"!</div>
}
