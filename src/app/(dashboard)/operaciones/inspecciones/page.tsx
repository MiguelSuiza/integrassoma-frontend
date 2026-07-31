'use client'

import * as React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CheckSquare, Plus, Trash2, Loader2, Search, ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle, XCircle, Pencil, FileDown } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { inspeccionService } from '@/services/inspeccionService'
import { InspeccionListDto } from '@/types/operaciones/checklists'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export default function InspeccionesPage() {
  const [inspecciones, setInspecciones] = React.useState<InspeccionListDto[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  
  // Pagination & Search state
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  const [search, setSearch] = React.useState('')
  const [totalPages, setTotalPages] = React.useState(1)

  const fetchInspecciones = React.useCallback(async () => {
    try {
      setIsLoading(true)
      const res = await inspeccionService.list({ pageNumber: page, pageSize, searchTerm: search })
      if (res.data) {
        // The backend returns an array directly, not a PaginatedList object
        const items = Array.isArray(res.data) ? res.data : (res.data as any).items || []
        setInspecciones(items)
        setTotalPages(1) // No pagination provided by backend yet
      }
    } catch (error) {
      console.error('Error fetching inspecciones', error)
      toast.error('Ocurrió un error al cargar las inspecciones.')
    } finally {
      setIsLoading(false)
    }
  }, [page, pageSize, search])

  React.useEffect(() => {
    fetchInspecciones()
  }, [fetchInspecciones])

  const handleDelete = async (id: number) => {
    if (!confirm('¿Está seguro de eliminar esta inspección?')) return
    try {
      await inspeccionService.delete(id)
      toast.success('Inspección eliminada correctamente.')
      await fetchInspecciones()
    } catch (error) {
      console.error('Error deleting inspeccion', error)
      toast.error('Ocurrió un error al intentar eliminar la inspección.')
    }
  }

  const handleDownloadPdf = async (id: number) => {
    try {
      toast.loading('Generando PDF...', { id: 'pdf-toast' })
      const blob = await inspeccionService.downloadPdf(id)
      const url = window.URL.createObjectURL(new Blob([blob as any]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `Inspeccion_${id}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success('PDF descargado correctamente.', { id: 'pdf-toast' })
    } catch (error) {
      console.error('Error downloading PDF', error)
      toast.error('Ocurrió un error al descargar el PDF.', { id: 'pdf-toast' })
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    fetchInspecciones()
  }

  const renderResultado = (resultado: string) => {
    switch (resultado) {
      case 'Aprobado':
        return (
          <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Aprobado
          </span>
        )
      case 'Rechazado':
        return (
          <span className="inline-flex items-center rounded-full bg-red-50 px-2 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/20">
            <XCircle className="w-3 h-3 mr-1" />
            Rechazado
          </span>
        )
      case 'Con Observaciones':
        return (
          <span className="inline-flex items-center rounded-full bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-800 ring-1 ring-inset ring-yellow-600/20">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Con Observaciones
          </span>
        )
      default:
        return <span>{resultado}</span>
    }
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-background/80 backdrop-blur-xl p-4 rounded-2xl shadow-sm border">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <CheckSquare className="h-6 w-6 text-primary" />
            Inspecciones Pre-uso
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Registro y control de inspecciones de equipos y áreas.</p>
        </div>
        <Link href="/operaciones/inspecciones/nuevo">
          <Button size="lg" className="rounded-xl shadow-md h-12 px-6 w-full sm:w-auto">
            <Plus className="mr-2 h-5 w-5" />
            Nueva Inspección
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mt-6">
        <form onSubmit={handleSearch} className="relative w-full sm:w-96 flex">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar inspección..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 rounded-xl flex-1"
          />
          <Button type="submit" variant="secondary" className="ml-2 rounded-xl">
            Buscar
          </Button>
        </form>
      </div>

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden mt-4">
        {isLoading ? (
          <div className="flex justify-center items-center p-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Cargando inspecciones...</span>
          </div>
        ) : inspecciones.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <CheckSquare className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-semibold">No se encontraron inspecciones</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">
              No hay inspecciones que mostrar. Intenta con otra búsqueda o registra una nueva.
            </p>
            <Link href="/operaciones/inspecciones/nuevo">
              <Button variant="outline" className="rounded-xl">
                Registrar Nueva Inspección
              </Button>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="font-semibold text-foreground">Fecha</TableHead>
                    <TableHead className="font-semibold text-foreground">Plantilla</TableHead>
                    <TableHead className="font-semibold text-foreground">Obra</TableHead>
                    <TableHead className="font-semibold text-foreground">Inspector</TableHead>
                    <TableHead className="font-semibold text-foreground">Resultado</TableHead>
                    <TableHead className="text-right font-semibold text-foreground">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inspecciones.map((inspeccion) => (
                    <TableRow key={inspeccion.id} className="hover:bg-muted/30 transition-colors group">
                      <TableCell className="font-medium">
                        {format(new Date(inspeccion.fechaInspeccion + 'T00:00:00'), 'dd/MM/yyyy', { locale: es })}
                      </TableCell>
                      <TableCell>{inspeccion.plantillaNombre || 'Desconocida'}</TableCell>
                      <TableCell>{inspeccion.obraNombre || 'Desconocida'}</TableCell>
                      <TableCell>{inspeccion.inspectorNombre || 'Desconocido'}</TableCell>
                      <TableCell>{renderResultado(inspeccion.resultado)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link href={`/operaciones/inspecciones/editar/${inspeccion.id}`}>
                            <Button variant="ghost" size="icon" title="Ver / Editar" className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-100/50 rounded-lg">
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            title="Descargar PDF"
                            className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-100/50 rounded-lg"
                            onClick={() => handleDownloadPdf(inspeccion.id)}
                          >
                            <FileDown className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            title="Eliminar"
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-100/50 rounded-lg"
                            onClick={() => handleDelete(inspeccion.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            
            <div className="flex items-center justify-between border-t p-4">
              <div className="text-sm text-muted-foreground">
                Página {page} de {totalPages}
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="rounded-xl"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="rounded-xl"
                >
                  Siguiente
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
