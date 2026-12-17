import { Link, useHead } from "@hamur/adapter-html"

export default function NotFound(): string {
  useHead({ title: "Page not found" })
  return `<main class="mx-auto flex max-w-md flex-1 flex-col items-center justify-center px-4 py-24 text-center">
  <h1 class="text-2xl font-medium tracking-tight text-heading">This page does not exist</h1>
  <p class="mt-2 text-[15px] text-muted">The address may have changed. The playground and the docs are still here.</p>
  <div class="mt-6 flex gap-3">${Link({ to: "/", class: "button button-primary", children: "Open the playground" })}${Link({ to: "/docs", class: "button", children: "Read the docs" })}</div>
</main>`
}
