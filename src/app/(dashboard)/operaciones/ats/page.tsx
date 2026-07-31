'use client'

import * as React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FileSignature, Plus, Pencil, Trash2, Loader2, Download, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { atsService } from '@/services/atsService'
import { AtsResponse } from '@/types/ats'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { toast } from 'sonner'

export default function AtsPage() {
  const [atsList, setAtsList] = React.useState<AtsResponse[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  
  // Pagination & Search state
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  const [search, setSearch] = React.useState('')
  const [totalPages, setTotalPages] = React.useState(1)

  const fetchAtsList = React.useCallback(async () => {
    try {
      setIsLoading(true)
      const res = await atsService.list({ pageNumber: page, pageSize, searchTerm: search })
      if (res.data) {
        setAtsList(res.data.items || [])
        setTotalPages(res.data.totalPages || 1)
      }
    } catch (error) {
      console.error('Error fetching ATS', error)
      toast.error('Ocurrió un error al cargar los registros ATS.')
    } finally {
      setIsLoading(false)
    }
  }, [page, pageSize, search])

  React.useEffect(() => {
    fetchAtsList()
  }, [fetchAtsList])

  const handleDelete = async (id: number) => {
    if (!confirm('¿Está seguro de eliminar este ATS?')) return
    try {
      await atsService.delete(id)
      toast.success('ATS eliminado correctamente.')
      await fetchAtsList()
    } catch (error) {
      console.error('Error deleting ATS', error)
      toast.error('Ocurrió un error al intentar eliminar el ATS.')
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    fetchAtsList()
  }

  const handleDownloadPdf = async (id: number) => {
    try {
      toast.info('Descargando PDF...')
      const response = await atsService.downloadPdf(id)
      
      // Manejar la descarga del blob
      const blob = new Blob([response as unknown as BlobPart], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `ATS_${id}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.parentNode?.removeChild(link)
      window.URL.revokeObjectURL(url)
      
      toast.success('PDF descargado exitosamente.')
    } catch (error) {
      console.error('Error downloading PDF', error)
      toast.error('Error al descargar el archivo PDF.')
    }
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-background/80 backdrop-blur-xl p-4 rounded-2xl shadow-sm border">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <FileSignature className="h-6 w-6 text-primary" />
            Análisis de Trabajo Seguro (ATS)
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Gestión y control de los documentos ATS registrados en campo.</p>
        </div>
        <Link href="/operaciones/ats/nuevo">
          <Button size="lg" className="rounded-xl shadow-md h-12 px-6 w-full sm:w-auto">
            <Plus className="mr-2 h-5 w-5" />
            Nuevo ATS
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mt-6">
        <form onSubmit={handleSearch} className="relative w-full sm:w-96 flex">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar ATS..." 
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
            <span className="ml-2 text-muted-foreground">Cargando registros...</span>
          </div>
        ) : atsList.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <FileSignature className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-semibold">No se encontraron registros</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">
              No hay documentos ATS que mostrar. Intenta con otra búsqueda o registra uno nuevo.
            </p>
            <Link href="/operaciones/ats/nuevo">
              <Button variant="outline" className="rounded-xl">
                Registrar Nuevo ATS
              </Button>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="font-semibold text-foreground">Fecha y Hora</TableHead>
                    <TableHead className="font-semibold text-foreground">Turno</TableHead>
                    <TableHead className="font-semibold text-foreground">Ubicación</TableHead>
                    <TableHead className="font-semibold text-foreground">Trabajo</TableHead>
                    <TableHead className="text-right font-semibold text-foreground">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {atsList.map((ats) => (
                    <TableRow key={ats.id} className="hover:bg-muted/30 transition-colors group">
                      <TableCell className="font-medium">
                        {format(new Date(ats.fecha), 'dd/MM/yyyy', { locale: es })} <br />
                        <span className="text-muted-foreground text-xs">{ats.horaInicio}</span>
                      </TableCell>
                      <TableCell>{ats.turno}</TableCell>
                      <TableCell>{ats.ubicacion}</TableCell>
                      <TableCell className="max-w-[200px] truncate" title={ats.trabajoARealizar}>{ats.trabajoARealizar}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            title="Descargar PDF"
                            className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-100/50 rounded-lg"
                            onClick={() => handleDownloadPdf(ats.id)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Link href={`/operaciones/ats/editar/${ats.id}`}>
                            <Button variant="ghost" size="icon" title="Editar" className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-100/50 rounded-lg">
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            title="Eliminar"
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-100/50 rounded-lg"
                            onClick={() => handleDelete(ats.id)}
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
