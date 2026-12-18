export { formatRole, formatUnit } from '../../../../core/danfe/helpers';

/** Converte o código tpServ do CT-e em descrição legível. */
export function formatCteServiceType(code?: string | number | null): string {
  if (code === undefined || code === null) return 'Normal';
  const map: Record<string, string> = {
    '0': 'Normal',
    '1': 'Subcontratação',
    '2': 'Redespacho',
    '3': 'Redespacho Intermediário',
    '4': 'Serviço Vinculado a Multimodal',
  };
  const key = String(code).trim();
  return map[key] || key || 'Normal';
}
