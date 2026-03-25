import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Layout } from '../../core/Layout';
import { Card } from '../../core/Card';
import { Input } from '../../core/Input';
import { Button } from '../../core/Button';
import { Calendar, AlertCircle, CheckCircle, Clock, XCircle } from 'lucide-react';
import { vacationRequestsApi } from '../../services/vacationRequests';
import type { CreateVacationRequestDto, ValidationResult } from '../../services/vacationRequests';

interface VacationFormData {
  startDate: string;
  endDate: string;
  notes?: string;
}

export const VacationRequest = () => {
  const queryClient = useQueryClient();
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const { register, handleSubmit, watch, formState: { errors }, reset } = useForm<VacationFormData>();

  const startDate = watch('startDate');
  const endDate = watch('endDate');

  const { data: balances, isLoading: balancesLoading } = useQuery({
    queryKey: ['vacationBalances'],
    queryFn: vacationRequestsApi.getBalance,
  });

  const { data: requests, isLoading: requestsLoading } = useQuery({
    queryKey: ['vacationRequests'],
    queryFn: vacationRequestsApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: vacationRequestsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vacationRequests'] });
      queryClient.invalidateQueries({ queryKey: ['vacationBalances'] });
      reset();
      setValidationResult(null);
      alert('Solicitação de férias criada com sucesso!');
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || 'Erro ao criar solicitação';
      alert(errorMessage);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: vacationRequestsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vacationRequests'] });
      queryClient.invalidateQueries({ queryKey: ['vacationBalances'] });
      alert('Solicitação cancelada com sucesso!');
    },
    onError: () => {
      alert('Erro ao cancelar solicitação');
    },
  });

  useEffect(() => {
    const validateDates = async () => {
      if (startDate && endDate) {
        setIsValidating(true);
        try {
          const result = await vacationRequestsApi.validate({ startDate, endDate });
          setValidationResult(result);
        } catch (error) {
          setValidationResult(null);
        } finally {
          setIsValidating(false);
        }
      } else {
        setValidationResult(null);
      }
    };

    const timeoutId = setTimeout(validateDates, 500);
    return () => clearTimeout(timeoutId);
  }, [startDate, endDate]);

  const onSubmit = (data: VacationFormData) => {
    if (!validationResult?.valid) {
      alert('Por favor, corrija os erros antes de enviar');
      return;
    }

    createMutation.mutate(data);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      PENDING: { color: 'bg-yellow-100 text-yellow-800', icon: Clock, label: 'Pendente' },
      APPROVED: { color: 'bg-green-100 text-green-800', icon: CheckCircle, label: 'Aprovado' },
      REJECTED: { color: 'bg-red-100 text-red-800', icon: XCircle, label: 'Rejeitado' },
      CANCELLED: { color: 'bg-gray-100 text-gray-800', icon: XCircle, label: 'Cancelado' },
    };

    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
        <Icon size={16} />
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Calendar className="text-blue-600" />
          Solicitação de Férias
        </h1>
        <p className="text-gray-600 mt-2">Solicite suas férias e acompanhe o status</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {balancesLoading ? (
          <div className="col-span-3 flex justify-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          balances?.map((balance) => (
            <Card key={balance.id}>
              <h3 className="text-sm font-medium text-gray-600 mb-2">Saldo de Férias</h3>
              <p className="text-3xl font-bold text-blue-600 mb-2">{balance.availableDays} dias</p>
              <div className="text-sm text-gray-600">
                <p>Período: {formatDate(balance.periodStart)} - {formatDate(balance.periodEnd)}</p>
                <p>Total: {balance.totalDays} dias</p>
                <p>Utilizados: {balance.usedDays} dias</p>
              </div>
            </Card>
          ))
        )}
      </div>

      <Card className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Nova Solicitação</h2>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              type="date"
              label="Data de Início"
              {...register('startDate', { required: 'Data de início é obrigatória' })}
              error={errors.startDate?.message}
            />
            
            <Input
              type="date"
              label="Data de Fim"
              {...register('endDate', { required: 'Data de fim é obrigatória' })}
              error={errors.endDate?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Observações (opcional)
            </label>
            <textarea
              {...register('notes')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="Adicione observações sobre sua solicitação..."
            />
          </div>

          {isValidating && (
            <div className="flex items-center gap-2 text-blue-600">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
              <span>Validando...</span>
            </div>
          )}

          {validationResult && (
            <div className={`p-4 rounded-lg ${validationResult.valid ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
              {validationResult.valid ? (
                <div className="flex items-start gap-2">
                  <CheckCircle className="text-green-600 mt-0.5" size={20} />
                  <div>
                    <p className="font-medium text-green-800">Validação bem-sucedida!</p>
                    <p className="text-sm text-green-700 mt-1">
                      Dias solicitados: {validationResult.daysRequested} dias úteis
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-2">
                  <AlertCircle className="text-red-600 mt-0.5" size={20} />
                  <div>
                    <p className="font-medium text-red-800 mb-2">Erros de validação:</p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-red-700">
                      {validationResult.errors.map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-4">
            <Button
              type="submit"
              disabled={!validationResult?.valid || createMutation.isPending}
            >
              {createMutation.isPending ? 'Enviando...' : 'Solicitar Férias'}
            </Button>
            
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                setValidationResult(null);
              }}
            >
              Limpar
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Minhas Solicitações</h2>
        
        {requestsLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : requests && requests.length > 0 ? (
          <div className="space-y-4">
            {requests.map((request) => (
              <div key={request.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {getStatusBadge(request.status)}
                      <span className="text-sm text-gray-500">
                        {request.daysRequested} dias úteis
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Início:</span>
                        <span className="ml-2 font-medium">{formatDate(request.startDate)}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Fim:</span>
                        <span className="ml-2 font-medium">{formatDate(request.endDate)}</span>
                      </div>
                    </div>
                    
                    {request.notes && (
                      <p className="mt-2 text-sm text-gray-600">
                        <span className="font-medium">Observações:</span> {request.notes}
                      </p>
                    )}
                    
                    {request.rejectionReason && (
                      <p className="mt-2 text-sm text-red-600">
                        <span className="font-medium">Motivo da rejeição:</span> {request.rejectionReason}
                      </p>
                    )}
                  </div>
                  
                  {request.status === 'PENDING' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (confirm('Deseja realmente cancelar esta solicitação?')) {
                          deleteMutation.mutate(request.id);
                        }
                      }}
                      disabled={deleteMutation.isPending}
                    >
                      Cancelar
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600 text-center py-8">Nenhuma solicitação encontrada</p>
        )}
      </Card>
    </Layout>
  );
};
