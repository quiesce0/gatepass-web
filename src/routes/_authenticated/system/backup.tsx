import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/system/backup')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_authenticated/system/backup"!</div>
}
