const REPOSITORIES = [
  { name: 'Site', url: 'https://github.com/jamtasticgd/jamtastic' },
  { name: 'API', url: 'https://github.com/jamtasticgd/jamtastic-api' },
]

export function Footer() {
  return (
    <footer className="border-t border-ink/10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 py-6 text-center text-sm text-ink/70">
        <p>O Jamtastic é um projeto de código aberto. Qualquer pessoa pode contribuir!</p>
        <ul className="flex gap-4">
          {REPOSITORIES.map(({ name, url }) => (
            <li key={url}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-secondary hover:underline"
              >
                {name} no GitHub
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
