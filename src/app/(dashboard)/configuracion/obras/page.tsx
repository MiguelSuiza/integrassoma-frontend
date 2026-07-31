'use client'

import * as React from 'react'
import { obraService } from '@/services/obraService'
import { empresaService } from '@/services/empresaService'
import { Obra } from '@/types/obra'
import { Empresa } from '@/types/empresa'
import { ObraForm } from '@/components/obras/obra-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Plus, Search, Pencil, Trash2, HardHat } from 'lucide-react'

export default function ObrasPage() {
  const [obras, setObras] = React.useState<Obra[]>([])
  const [empresas, setEmpresas] = React.useState<Record<number, string>>({})
  const [loading, setLoading] = React.useState(true)
  const [searchTerm, setSearchTerm] = React.useState('')
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [currentObra, setCurrentObra] = React.useState<Obra | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const loadData = async () => {
    try {
      setLoading(true)
      // Cargamos obras y empresas en paralelo para armar la vista
      const [obrasRes, empresasRes] = await Promise.all([
        obraService.getAll(),
        empresaService.getAll()
      ])
      setObras(obrasRes.data || [])
      
      const empMap: Record<number, string> = {}
      empresasRes.data?.forEach(e => empMap[e.id] = e.razonSocial)
      setEmpresas(empMap)
    } catch (error) {
      console.error("Error cargando datos:", error)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadData()
  }, [])

  const handleOpenModal = (obra?: Obra) => {
    setCurrentObra(obra || null)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setCurrentObra(null)
  }

  const handleSubmit = async (data: Partial<Obra>) => {
    try {
      setIsSubmitting(true)
      if (currentObra?.id) {
        await obraService.update(currentObra.id, { ...data, id: currentObra.id })
      } else {
        await obraService.create(data)
      }
      handleCloseModal()
      loadData()
    } catch (error) {
      console.error("Error guardando obra:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (confirm('¿Está seguro de eliminar esta obra? Esta acción no se puede deshacer.')) {
      try {
        await obraService.delete(id)
        loadData()
      } catch (error) {
        console.error("Error eliminando obra:", error)
      }
    }
  }

  const filteredObras = obras.filter(o => 
    o.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    empresas[o.empresaPrincipalId]?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <HardHat className="h-8 w-8 text-primary" />
            Obras y Sedes
          </h2>
          <p className="text-muted-foreground mt-1">Gestión de proyectos activos y asignación de empresas principales.</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="shadow-md rounded-xl px-6">
          <Plus className="mr-2 h-5 w-5" /> Agregar Obra
        </Button>
      </div>

      <div className="rounded-2xl border-none shadow-sm bg-card overflow-hidden">
        <div className="p-5 border-b border-muted/50 bg-card">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre de obra o empresa..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-muted/30 border-none rounded-xl h-10 focus-visible:ring-1 focus-visible:ring-primary/50"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/20 hover:bg-muted/20 border-b-muted/50">
                <TableHead className="font-semibold text-muted-foreground h-12 px-6">Nombre de la Obra</TableHead>
                <TableHead className="font-semibold text-muted-foreground h-12">Empresa Principal</TableHead>
                <TableHead className="font-semibold text-muted-foreground h-12">Ubicación</TableHead>
                <TableHead className="font-semibold text-muted-foreground h-12">F. Inicio</TableHead>
                <TableHead className="text-right font-semibold text-muted-foreground h-12 px-6">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">Cargando datos...</TableCell>
                </TableRow>
              ) : filteredObras.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">No se encontraron obras registradas.</TableCell>
                </TableRow>
              ) : (
                filteredObras.map((obra) => (
                  <TableRow key={obra.id} className="hover:bg-muted/30 border-b-muted/20 transition-colors">
                    <TableCell className="font-medium px-6">
                      <div className="flex flex-col">
                        <span>{obra.nombre}</span>
                        <span className="text-xs text-muted-foreground">{obra.tipoObra}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground font-medium">
                      {empresas[obra.empresaPrincipalId] || 'Cargando...'}
                    </TableCell>
                    <TableCell className="text-muted-foreground truncate max-w-[200px]">{obra.ubicacion}</TableCell>
                    <TableCell className="text-muted-foreground">{new Date(obra.fechaInicio).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right px-6">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary transition-colors" onClick={() => handleOpenModal(obra)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors" onClick={() => handleDelete(obra.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[550px] rounded-2xl border-none shadow-2xl p-0 overflow-visible">
          <div className="px-6 py-6 border-b bg-muted/10">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">
                {currentObra ? 'Editar Obra' : 'Registrar Nueva Obra'}
              </DialogTitle>
              <DialogDescription>
                Complete la información de la sede o proyecto.
              </DialogDescription>
            </DialogHeader>
          </div>
          <div className="p-6 overflow-y-auto max-h-[70vh]">
            <ObraForm 
              initialData={currentObra} 
              onSubmit={handleSubmit} 
              onCancel={handleCloseModal}
              isLoading={isSubmitting}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
