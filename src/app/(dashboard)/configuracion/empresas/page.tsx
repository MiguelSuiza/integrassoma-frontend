'use client'

import * as React from 'react'
import { empresaService } from '@/services/empresaService'
import { Empresa } from '@/types/empresa'
import { EmpresaForm } from '@/components/empresas/empresa-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Plus, Search, Pencil, Trash2, Building2 } from 'lucide-react'

export default function EmpresasPage() {
  const [empresas, setEmpresas] = React.useState<Empresa[]>([])
  const [loading, setLoading] = React.useState(true)
  const [searchTerm, setSearchTerm] = React.useState('')
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [currentEmpresa, setCurrentEmpresa] = React.useState<Empresa | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const loadData = async () => {
    try {
      setLoading(true)
      const res = await empresaService.getAll()
      // Nuestro response tiene code, message, data. Extraemos data.
      setEmpresas(res.data || [])
    } catch (error) {
      console.error("Error cargando empresas:", error)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadData()
  }, [])

  const handleOpenModal = (empresa?: Empresa) => {
    setCurrentEmpresa(empresa || null)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setCurrentEmpresa(null)
  }

  const handleSubmit = async (data: Partial<Empresa>) => {
    try {
      setIsSubmitting(true)
      if (currentEmpresa?.id) {
        // Enviar todo el payload con el ID incluido
        await empresaService.update(currentEmpresa.id, { ...data, id: currentEmpresa.id })
      } else {
        await empresaService.create(data)
      }
      handleCloseModal()
      loadData()
    } catch (error) {
      console.error("Error guardando empresa:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (confirm('¿Está seguro de eliminar esta empresa? Esta acción no se puede deshacer.')) {
      try {
        await empresaService.delete(id)
        loadData()
      } catch (error) {
        console.error("Error eliminando empresa:", error)
      }
    }
  }

  const filteredEmpresas = empresas.filter(e => 
    e.razonSocial?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.ruc?.includes(searchTerm)
  )

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Building2 className="h-8 w-8 text-primary" />
            Empresas
          </h2>
          <p className="text-muted-foreground mt-1">Administra el padrón de empresas contratistas y sedes del sistema.</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="shadow-md rounded-xl px-6">
          <Plus className="mr-2 h-5 w-5" /> Agregar Empresa
        </Button>
      </div>

      <div className="rounded-2xl border-none shadow-sm bg-card overflow-hidden">
        <div className="p-5 border-b border-muted/50 bg-card">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por razón social o RUC..."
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
                <TableHead className="font-semibold text-muted-foreground h-12 px-6">Razón Social</TableHead>
                <TableHead className="font-semibold text-muted-foreground h-12">RUC</TableHead>
                <TableHead className="font-semibold text-muted-foreground h-12">Dirección</TableHead>
                <TableHead className="font-semibold text-muted-foreground h-12">Tipo</TableHead>
                <TableHead className="text-right font-semibold text-muted-foreground h-12 px-6">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-primary"></div>
                      Cargando datos...
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredEmpresas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                    No se encontraron empresas registradas.
                  </TableCell>
                </TableRow>
              ) : (
                filteredEmpresas.map((empresa) => (
                  <TableRow key={empresa.id} className="hover:bg-muted/30 border-b-muted/20 transition-colors">
                    <TableCell className="font-medium px-6">{empresa.razonSocial}</TableCell>
                    <TableCell className="text-muted-foreground">{empresa.ruc}</TableCell>
                    <TableCell className="text-muted-foreground truncate max-w-[200px]">{empresa.direccion}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        empresa.esContratista 
                          ? 'bg-blue-100/80 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' 
                          : 'bg-zinc-100/80 text-zinc-700 dark:bg-zinc-500/20 dark:text-zinc-400'
                      }`}>
                        {empresa.esContratista ? 'Contratista' : 'Principal'}
                      </span>
                    </TableCell>
                    <TableCell className="text-right px-6">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary transition-colors" onClick={() => handleOpenModal(empresa)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors" onClick={() => handleDelete(empresa.id)}>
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
        <DialogContent className="sm:max-w-[500px] rounded-2xl border-none shadow-2xl p-0 overflow-hidden">
          <div className="px-6 py-6 border-b bg-muted/10">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">
                {currentEmpresa ? 'Editar Empresa' : 'Registrar Nueva Empresa'}
              </DialogTitle>
              <DialogDescription>
                Complete la información requerida de la empresa.
              </DialogDescription>
            </DialogHeader>
          </div>
          <div className="p-6">
            <EmpresaForm 
              initialData={currentEmpresa} 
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
