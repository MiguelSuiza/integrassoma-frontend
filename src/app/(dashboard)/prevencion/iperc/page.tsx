'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { IpercTable } from '@/components/operaciones/iperc/iperc-table';
import { getIpercs, deleteIperc } from '@/services/iperc.service';
import { toast } from 'sonner';
import { IpercResponseDto } from '@/types/operaciones/iperc';

export default function IpercPage() {
  const router = useRouter();
  const [ipercs, setIpercs] = React.useState<IpercResponseDto[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  const fetchIpercs = async () => {
    try {
      setIsLoading(true);
      const res = await getIpercs({ pageNumber: 1, pageSize: 100 });
      if (res.data) {
        const items = Array.isArray(res.data) ? res.data : (res.data as any).items || [];
        setIpercs(items);
      }
    } catch (error) {
      console.error(error);
      toast.error('Ocurrió un error al cargar las Matrices IPERC');
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    fetchIpercs();
  }, []);

  const handleEdit = (id: number) => {
    router.push(`/prevencion/iperc/editar/${id}`);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('¿Está seguro de eliminar esta Matriz IPERC?')) {
      try {
        await deleteIperc(id);
        toast.success('IPERC eliminada correctamente');
        fetchIpercs();
      } catch (error) {
        console.error(error);
        toast.error('Ocurrió un error al eliminar la IPERC');
      }
    }
  };

  const handleAdd = () => {
    router.push('/prevencion/iperc/nuevo');
  };

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto w-full">
      <div className="bg-card rounded-2xl shadow-sm border p-6">
        <IpercTable 
          data={ipercs} 
          isLoading={isLoading} 
          onAdd={handleAdd} 
          onEdit={handleEdit} 
          onDelete={handleDelete} 
        />
      </div>
    </div>
  );
}
