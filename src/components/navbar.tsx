import { Link, useNavigate } from '@tanstack/react-router'
import { ChevronDown, LogOut, Plus, User, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { logout, useIsAuthenticated } from '@/lib/auth'
import { useMe } from '@/lib/queries'

export function Navbar() {
  const authenticated = useIsAuthenticated()
  const { data: me } = useMe()
  const navigate = useNavigate()

  return (
    <header className="bg-primary shadow-sm">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" aria-label="Jamtastic">
          <img src="/images/jamtastic-white-logo.png" alt="Jamtastic" className="h-9 w-auto" />
        </Link>
        <div className="flex items-center gap-2">
          {authenticated ? (
            <>
              <Button asChild variant="primary" size="sm">
                <Link to="/teams/new">
                  <Plus className="size-4" aria-hidden /> Novo time
                </Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" aria-label="Menu do usuário">
                    <User className="size-4" aria-hidden />
                    <span className="max-w-32 truncate">{me?.name ?? 'Conta'}</span>
                    <ChevronDown className="size-4" aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {me && <DropdownMenuLabel>{me.email}</DropdownMenuLabel>}
                  <DropdownMenuItem onSelect={() => navigate({ to: '/me' })}>
                    <User className="size-4" aria-hidden /> Meu perfil
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => navigate({ to: '/me/teams' })}>
                    <Users className="size-4" aria-hidden /> Meus times
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={async () => {
                      await logout()
                      await navigate({ to: '/' })
                    }}
                  >
                    <LogOut className="size-4" aria-hidden /> Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/login">Entrar</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/signup">Cadastrar</Link>
              </Button>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
