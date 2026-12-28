import { useState } from 'react';
import { CompanyModal } from '../../features/depreciation/components/modals/CompanyModal';
import { useDepreciationStore } from '../../stores/depreciation.store';
import { useWorkspaceStore } from '../../stores/workspace.store';
import { syncBuscadorActiveFromGlobalCompany } from '../../lib/global-company';
import { ConfirmModal } from '../ConfirmModal';
import { toast } from '../Toast';

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export function CompanyManagementModals() {
  const companyModal = useDepreciationStore((state) => state.companyModal);
  const companyToDelete = useDepreciationStore((state) => state.companyToDelete);
  const closeCompanyModal = useDepreciationStore((state) => state.closeCompanyModal);
  const cancelDeleteCompany = useDepreciationStore((state) => state.cancelDeleteCompany);
  const createCompany = useDepreciationStore((state) => state.createCompany);
  const updateCompany = useDepreciationStore((state) => state.updateCompany);
  const deleteCompany = useDepreciationStore((state) => state.deleteCompany);
  const currentTheme = useWorkspaceStore((state) => state.settings.theme || 'dark');
  const isLight = currentTheme === 'light';
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSaveCompany = async (data: any) => {
    const modal = companyModal;
    if (!modal) return;

    if (modal.mode === 'edit' && modal.company) {
      const editingId = modal.company.id;
      try {
        await updateCompany(editingId, data);
        const state = useDepreciationStore.getState();
        if (state.selectedCompanyId === editingId) {
          const selected = state.companies.find((company) => company.id === editingId) || null;
          syncBuscadorActiveFromGlobalCompany(selected);
        }
        closeCompanyModal();
        toast.success(
          'Empresa atualizada',
          `Os dados de "${data.name || modal.company.name}" foram atualizados.`
        );
      } catch (error) {
        const message = errorMessage(error, 'Não foi possível atualizar a empresa.');
        toast.error('Erro ao atualizar empresa', message);
        throw error instanceof Error ? error : new Error(message);
      }
      return;
    }

    try {
      const created = await createCompany(data);
      syncBuscadorActiveFromGlobalCompany(created);
      closeCompanyModal();
      toast.success(
        'Empresa cadastrada',
        `"${created.name}" foi cadastrada e selecionada como empresa ativa.`
      );
    } catch (error) {
      const message = errorMessage(error, 'Não foi possível cadastrar a empresa.');
      toast.error('Erro ao cadastrar empresa', message);
      throw error instanceof Error ? error : new Error(message);
    }
  };

  const handleConfirmDelete = async () => {
    const target = companyToDelete;
    if (!target) return;
    setIsDeleting(true);
    try {
      await deleteCompany(target.id);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('wsf:companies-updated', {
            detail: { action: 'delete', companyId: target.id },
          })
        );
      }
      const state = useDepreciationStore.getState();
      const selected =
        state.companies.find((company) => company.id === state.selectedCompanyId) || null;
      syncBuscadorActiveFromGlobalCompany(selected);
      cancelDeleteCompany();
      toast.success('Empresa excluída', `"${target.name}" foi excluída.`);
    } catch (error) {
      const message = errorMessage(error, 'Não foi possível excluir a empresa.');
      toast.error('Erro ao excluir empresa', message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      {companyModal && (
        <CompanyModal
          key={`${companyModal.mode}-${companyModal.company?.id ?? 'new'}`}
          isLight={isLight}
          editing={companyModal.mode === 'edit' ? companyModal.company : null}
          onClose={closeCompanyModal}
          onSave={handleSaveCompany}
        />
      )}
      <ConfirmModal
        isOpen={Boolean(companyToDelete)}
        title="Excluir empresa"
        description={
          companyToDelete
            ? `Tem certeza que deseja excluir a empresa "${companyToDelete.name}"? Empresas com bens ou categorias vinculados podem ter esses registros removidos em cascata. Esta ação não pode ser desfeita.`
            : ''
        }
        confirmLabel="Excluir"
        confirmVariant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={cancelDeleteCompany}
      />
    </>
  );
}
