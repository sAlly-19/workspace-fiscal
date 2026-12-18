import { useEffect, useState } from 'react';
import type { CertificateHealthResult } from '@/core/buscador/domain/types';

/**
 * Consulta o status do certificado digital A1 da empresa ativa via preload/IPC.
 * Em modo web (sem window.fiscalApi) retorna null e o indicador permanece neutro.
 */
export function useCertificateHealth(
  companyNumericId?: number | null
): CertificateHealthResult | null {
  const [health, setHealth] = useState<CertificateHealthResult | null>(null);

  useEffect(() => {
    let cancelled = false;

    const checkHealth =
      typeof window !== 'undefined' ? window.fiscalApi?.certificates?.checkHealth : undefined;

    if (!companyNumericId || !checkHealth) {
      setHealth(null);
      return;
    }

    void Promise.resolve(checkHealth(companyNumericId))
      .then((result) => {
        if (!cancelled) setHealth(result ?? null);
      })
      .catch(() => {
        if (!cancelled) setHealth(null);
      });

    return () => {
      cancelled = true;
    };
  }, [companyNumericId]);

  return health;
}
