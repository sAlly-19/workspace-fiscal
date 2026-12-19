import React, { useState, useEffect } from 'react';
import { toast } from '../Toast';
import type { AppSettings, Company, CertificateInfo } from '@/core/buscador/domain/types';
import {
  StorageFolderCard,
  CompaniesListCard,
  SefazRulesCard,
} from './buscador';

interface BuscadorSettingsTabProps {
  isLight: boolean;
}

export function BuscadorSettingsTab({ isLight }: BuscadorSettingsTabProps) {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [activeCompany, setActiveCompany] = useState<Company | null>(null);
  const [activeCert, setActiveCert] = useState<CertificateInfo | null>(null);
  const [, setLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      if (typeof window !== 'undefined' && window.fiscalApi) {
        const [curSettings, allCompanies, active] = await Promise.all([
          window.fiscalApi.settings.get(),
          window.fiscalApi.companies.list(),
          window.fiscalApi.companies.getActive(),
        ]);
        setSettings(curSettings);
        setCompanies(allCompanies);
        setActiveCompany(active);
        if (active) {
          const cert = await window.fiscalApi.certificates.getForCompany(active.id);
          setActiveCert(cert);
        }
      }
    } catch (err: any) {
      console.warn('Falha ao carregar configurações do Buscador:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectFolder = async () => {
    try {
      const selected = await window.fiscalApi?.settings.selectFolder(
        'Pasta Padrão de Armazenamento de XMLs'
      );
      if (selected) {
        const updated = await window.fiscalApi?.settings.update({
          default_storage_path: selected,
        });
        if (updated) {
          setSettings(updated);
          toast.success('Pasta padrão atualizada', selected);
        }
      }
    } catch (err: any) {
      toast.error('Erro ao selecionar pasta', err.message);
    }
  };

  const defaultFolder = settings?.default_storage_path || '';

  return (
    <div className="space-y-6 select-none">
      <StorageFolderCard
        defaultFolder={defaultFolder}
        onSelectFolder={handleSelectFolder}
        isLight={isLight}
      />

      <CompaniesListCard
        companies={companies}
        activeCompany={activeCompany}
        activeCert={activeCert}
        isLight={isLight}
      />

      <SefazRulesCard isLight={isLight} />
    </div>
  );
}
