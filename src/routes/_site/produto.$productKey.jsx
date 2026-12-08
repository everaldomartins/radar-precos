import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_site/produto/$productKey')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_site/produto/$productKey"!</div>
}
