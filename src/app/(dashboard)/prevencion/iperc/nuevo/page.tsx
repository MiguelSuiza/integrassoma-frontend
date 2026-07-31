'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { IpercForm } from '@/components/operaciones/iperc/iperc-form';
import { createIperc } from '@/services/iperc.service';
import { obraService } from '@/services/obraService';
import { toast } from 'sonner';

export default function NuevoIpercPage() {
  const router = useRouter();
  const [obras, setObras] = React.useState<{ id: number; nombre: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    const fetchObras = async () => {
      try {
        const res = await obraService.getAll();
        if (res.data) {
          const items = Array.isArray(res.data) ? res.data : (res.data as any).items || [];
          setObras(items);
        }
      } catch (error) {
        console.error('Error fetching obras', error);
        toast.error('Error al cargar la lista de obras');
      }
    };
    fetchObras();
  }, []);

  const handleSubmit = async (data: any) => {
    try {
      setIsSubmitting(true);
      await createIperc(data);
      toast.success('IPERC creada correctamente');
      router.push('/prevencion/iperc');
    } catch (error) {
      console.error(error);
      toast.error('Ocurrió un error al crear la matriz IPERC');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push('/prevencion/iperc');
  };

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto w-full">
      <div className="bg-card rounded-2xl shadow-sm border p-6">
        <IpercForm 
          obras={obras}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isLoading={isSubmitting}
        />
      </div>
    </div>
  );
}
