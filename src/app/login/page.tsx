'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient } from '@/lib/api'

export default function LoginPage() {
  const router = useRouter()
  // Credenciales por defecto para agilizar las pruebas
  const [username, setUsername] = React.useState('admin@innovanextperu.com')
  const [password, setPassword] = React.useState('Password123!')
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Ahora usamos authClient que apunta al puerto 7195
      const response: any = await authClient.post('/Auth/login', { username, password })
      
      if (response && response.token) {
        // Guardamos el JWT en localStorage
        localStorage.setItem('jwt_token', response.token)
        // Redirigimos al Dashboard Principal
        router.push('/')
      } else {
        setError('Estructura de respuesta inválida del servidor')
      }
    } catch (err: any) {
      console.error('Detalle de error:', err)
      setError(err.message || 'Credenciales incorrectas o error de conexión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-muted/20">
      <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
      
      <div className="relative z-10 w-full max-w-md px-4">
        <div className="overflow-hidden rounded-2xl border bg-background/50 p-8 shadow-xl backdrop-blur-xl">
          <div className="mb-8 flex flex-col items-center space-y-2 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <ShieldAlert className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">IntegraSSOMA</h1>
            <p className="text-sm text-muted-foreground">
              Ingresa tus credenciales para acceder al sistema
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-500 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Usuario (Correo)</Label>
              <Input
                id="username"
                type="email"
                placeholder="admin@innovanextperu.com"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="bg-background/50"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Contraseña</Label>
                <a href="#" className="text-xs font-medium text-primary hover:underline">
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-background/50"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Validando...' : 'Ingresar'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
