'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { IpercForm } from '@/components/operaciones/iperc/iperc-form';
import { getIpercById, updateIperc } from '@/services/iperc.service';
import { obraService } from '@/services/obraService';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function EditarIpercPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const id = parseInt(params.id, 10);
  const [initialData, setInitialData] = React.useState<any>(null);
  const [obras, setObras] = React.useState<{ id: number; nombre: string }[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    const fetchData = async () => {
      if (isNaN(id)) return;
      try {
        setIsLoading(true);
        const [obrasRes, ipercRes] = await Promise.all([
          obraService.getAll(),
          getIpercById(id)
        ]);

        if (obrasRes.data) {
          const items = Array.isArray(obrasRes.data) ? obrasRes.data : (obrasRes.data as any).items || [];
          setObras(items);
        }

        if (ipercRes.data) {
          setInitialData(ipercRes.data);
        } else {
          toast.error('No se pudo encontrar la matriz IPERC');
          router.push('/prevencion/iperc');
        }
      } catch (error) {
        console.error('Error fetching data', error);
        toast.error('Error al cargar la información');
        router.push('/prevencion/iperc');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id, router]);

  const handleSubmit = async (data: any) => {
    try {
      setIsSubmitting(true);
      await updateIperc(id, data);
      toast.success('IPERC actualizada correctamente');
      router.push('/prevencion/iperc');
    } catch (error) {
      console.error(error);
      toast.error('Ocurrió un error al actualizar la matriz IPERC');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push('/prevencion/iperc');
  };

  if (isLoading) {
    return (
      <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 flex justify-center items-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Cargando matriz IPERC...</span>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto w-full">
      <div className="bg-card rounded-2xl shadow-sm border p-6">
        <IpercForm 
          initialData={initialData}
          obras={obras}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isLoading={isSubmitting}
        />
      </div>
    </div>
  );
}
