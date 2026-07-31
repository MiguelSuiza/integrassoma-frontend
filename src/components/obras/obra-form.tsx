'use client'

import * as React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Check, ChevronsUpDown } from 'lucide-react'
import { Obra } from '@/types/obra'
import { Empresa } from '@/types/empresa'
import { empresaService } from '@/services/empresaService'

interface ObraFormProps {
  initialData?: Obra | null;
  onSubmit: (data: Partial<Obra>) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}

export function ObraForm({ initialData, onSubmit, onCancel, isLoading }: ObraFormProps) {
  const [empresas, setEmpresas] = React.useState<Empresa[]>([])
  const [openEmpresaPopup, setOpenEmpresaPopup] = React.useState(false)
  const [formData, setFormData] = React.useState<Partial<Obra>>(
    initialData || { nombre: '', ubicacion: '', tipoObra: '', empresaPrincipalId: 0, fechaInicio: '', fechaFin: '' }
  )

  React.useEffect(() => {
    const fetchEmpresas = async () => {
      try {
        const res = await empresaService.getAll()
        // Filtramos solo las empresas principales o mostramos todas según la regla de negocio
        setEmpresas(res.data || [])
      } catch (error) {
        console.error("Error cargando empresas:", error)
      }
    }
    fetchEmpresas()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit(formData)
  }

  const empresaSeleccionada = empresas.find(e => e.id === formData.empresaPrincipalId)

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2 flex flex-col">
        <Label>Empresa Principal (Popup Buscador)</Label>
        <Popover open={openEmpresaPopup} onOpenChange={setOpenEmpresaPopup}>
          <PopoverTrigger asChild>
            <Button variant="outline" role="combobox" aria-expanded={openEmpresaPopup} className="justify-between w-full font-normal">
              {empresaSeleccionada ? empresaSeleccionada.razonSocial : "Seleccione una empresa..."}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[400px] p-0 rounded-xl shadow-xl">
            <Command>
              <CommandInput placeholder="Buscar por RUC o Razón Social..." />
              <CommandList>
                <CommandEmpty>No se encontraron empresas.</CommandEmpty>
                <CommandGroup>
                  {empresas.map((empresa) => (
                    <CommandItem
                      key={empresa.id}
                      value={empresa.razonSocial}
                      onSelect={() => {
                        setFormData({ ...formData, empresaPrincipalId: empresa.id })
                        setOpenEmpresaPopup(false)
                      }}
                    >
                      <Check className={`mr-2 h-4 w-4 ${formData.empresaPrincipalId === empresa.id ? "opacity-100" : "opacity-0"}`} />
                      <div className="flex flex-col">
                        <span>{empresa.razonSocial}</span>
                        <span className="text-xs text-muted-foreground">RUC: {empresa.ruc}</span>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      <div className="space-y-2">
        <Label htmlFor="nombre">Nombre de la Obra</Label>
        <Input id="nombre" value={formData.nombre || ''} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} required />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="tipoObra">Tipo de Obra</Label>
          <Input id="tipoObra" value={formData.tipoObra || ''} onChange={(e) => setFormData({ ...formData, tipoObra: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ubicacion">Ubicación</Label>
          <Input id="ubicacion" value={formData.ubicacion || ''} onChange={(e) => setFormData({ ...formData, ubicacion: e.target.value })} required />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="fechaInicio">Fecha de Inicio</Label>
          <Input id="fechaInicio" type="date" value={formData.fechaInicio?.split('T')[0] || ''} onChange={(e) => setFormData({ ...formData, fechaInicio: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fechaFin">Fecha de Fin (Opcional)</Label>
          <Input id="fechaFin" type="date" value={formData.fechaFin?.split('T')[0] || ''} onChange={(e) => setFormData({ ...formData, fechaFin: e.target.value })} />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>Cancelar</Button>
        <Button type="submit" disabled={isLoading || formData.empresaPrincipalId === 0}>{isLoading ? 'Guardando...' : 'Guardar'}</Button>
      </div>
    </form>
  )
}
