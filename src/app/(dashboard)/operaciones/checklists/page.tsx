'use client'

import * as React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ClipboardList, Plus, Pencil, Trash2, Loader2, Search, ChevronLeft, ChevronRight, CheckCircle2, XCircle, Download } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { checklistService } from '@/services/checklistService'
import { PlantillaResponseDto } from '@/types/operaciones/checklists'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export default function ChecklistsPage() {
  const [plantillas, setPlantillas] = React.useState<PlantillaResponseDto[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  
  // Pagination & Search state
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  const [search, setSearch] = React.useState('')
  const [totalPages, setTotalPages] = React.useState(1)

  // Download state
  const [downloadingId, setDownloadingId] = React.useState<number | null>(null)

  const fetchPlantillas = React.useCallback(async () => {
    try {
      setIsLoading(true)
      const data = await checklistService.list()
      if (data) {
        setPlantillas(data)
      }
    } catch (error) {
      console.error('Error fetching plantillas', error)
      toast.error('Ocurrió un error al cargar las plantillas de checklist.')
    } finally {
      setIsLoading(false)
    }
  }, [page, pageSize, search])

  React.useEffect(() => {
    fetchPlantillas()
  }, [fetchPlantillas])

  const handleDelete = async (id: number) => {
    if (!confirm('¿Está seguro de eliminar esta plantilla?')) return
    try {
      await checklistService.delete(id)
      toast.success('Plantilla eliminada correctamente.')
      await fetchPlantillas()
    } catch (error) {
      console.error('Error deleting plantilla', error)
      toast.error('Ocurrió un error al intentar eliminar la plantilla.')
    }
  }

  const handleDownloadPdf = async (id: number) => {
    try {
      setDownloadingId(id)
      const blob = await checklistService.descargarFormatoPdf(id)
      
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Formato_${id}_Checklist.pdf`
      document.body.appendChild(a)
      a.click()
      
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      toast.success('El formato PDF se ha descargado correctamente')
    } catch (error) {
      console.error('Error downloading PDF', error)
      toast.error('Ocurrió un error al intentar descargar el formato PDF.')
    } finally {
      setDownloadingId(null)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    fetchPlantillas()
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-background/80 backdrop-blur-xl p-4 rounded-2xl shadow-sm border">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <ClipboardList className="h-6 w-6 text-primary" />
            Plantillas de Checklist e Inspecciones
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Gestión de plantillas dinámicas para inspecciones pre-uso.</p>
        </div>
        <Link href="/operaciones/checklists/nuevo">
          <Button size="lg" className="rounded-xl shadow-md h-12 px-6 w-full sm:w-auto">
            <Plus className="mr-2 h-5 w-5" />
            Nueva Plantilla
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mt-6">
        <form onSubmit={handleSearch} className="relative w-full sm:w-96 flex">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar plantilla..." 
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
            <span className="ml-2 text-muted-foreground">Cargando plantillas...</span>
          </div>
        ) : plantillas.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <ClipboardList className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-semibold">No se encontraron plantillas</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">
              No hay plantillas que mostrar. Intenta con otra búsqueda o registra una nueva.
            </p>
            <Link href="/operaciones/checklists/nuevo">
              <Button variant="outline" className="rounded-xl">
                Registrar Nueva Plantilla
              </Button>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="font-semibold text-foreground">Nombre</TableHead>
                    <TableHead className="font-semibold text-foreground">Descripción</TableHead>
                    <TableHead className="font-semibold text-foreground">Estado</TableHead>
                    <TableHead className="font-semibold text-foreground">Fecha de Creación</TableHead>
                    <TableHead className="text-right font-semibold text-foreground">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {plantillas.map((plantilla) => (
                    <TableRow key={plantilla.id} className="hover:bg-muted/30 transition-colors group">
                      <TableCell className="font-medium">
                        {plantilla.nombre}
                      </TableCell>
                      <TableCell className="max-w-[300px] truncate" title={plantilla.descripcion}>
                        {plantilla.descripcion || '-'}
                      </TableCell>
                      <TableCell>
                        {plantilla.estado ? (
                          <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Activo
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-red-50 px-2 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/20">
                            <XCircle className="w-3 h-3 mr-1" />
                            Inactivo
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        {plantilla.fechaCreacion ? format(new Date(plantilla.fechaCreacion), 'dd/MM/yyyy HH:mm', { locale: es }) : '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            title="Descargar Formato en Blanco"
                            className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-100/50 rounded-lg"
                            onClick={() => handleDownloadPdf(plantilla.id)}
                            disabled={downloadingId === plantilla.id}
                          >
                            {downloadingId === plantilla.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Download className="h-4 w-4" />
                            )}
                          </Button>
                          <Link href={`/operaciones/checklists/editar/${plantilla.id}`}>
                            <Button variant="ghost" size="icon" title="Editar" className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-100/50 rounded-lg">
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            title="Eliminar"
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-100/50 rounded-lg"
                            onClick={() => handleDelete(plantilla.id)}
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
