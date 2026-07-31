'use client'

import * as React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Empresa } from '@/types/empresa'

interface EmpresaFormProps {
  initialData?: Empresa | null;
  onSubmit: (data: Partial<Empresa>) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}

export function EmpresaForm({ initialData, onSubmit, onCancel, isLoading }: EmpresaFormProps) {
  const [formData, setFormData] = React.useState<Partial<Empresa>>(
    initialData || { razonSocial: '', ruc: '', direccion: '', esContratista: true }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // Aseguramos que el ID se envíe en la edición
    await onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="razonSocial">Razón Social</Label>
        <Input 
          id="razonSocial" 
          value={formData.razonSocial || ''} 
          onChange={(e) => setFormData({ ...formData, razonSocial: e.target.value })}
          required 
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="ruc">RUC</Label>
          <Input 
            id="ruc" 
            maxLength={11}
            value={formData.ruc || ''} 
            onChange={(e) => setFormData({ ...formData, ruc: e.target.value })}
            required 
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="esContratista">Tipo de Empresa</Label>
          <Select 
            value={formData.esContratista ? 'si' : 'no'} 
            onValueChange={(val) => setFormData({ ...formData, esContratista: val === 'si' })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccione tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="si">Contratista</SelectItem>
              <SelectItem value="no">Principal (Titular)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="direccion">Dirección</Label>
        <Input 
          id="direccion" 
          value={formData.direccion || ''} 
          onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
          required 
        />
      </div>
      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>Cancelar</Button>
        <Button type="submit" disabled={isLoading}>{isLoading ? 'Guardando...' : 'Guardar'}</Button>
      </div>
    </form>
  )
}
