import { useState, useCallback, ReactNode } from 'react';

interface UseModalManagerReturn {
  modalTitle: ReactNode;
  modalOpen: boolean;
  modalContent: ReactNode | undefined;
  setModalContent: (content: ReactNode | undefined) => void;
  openModal: (title: ReactNode, content: ReactNode | undefined) => void;
  closeModal: () => void;
}

export const useModalManager = (): UseModalManagerReturn => {
  const [modalTitle, setModalTitle] = useState<ReactNode>('');
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [modalContent, setModalContent] = useState<ReactNode | undefined>(undefined);

  const openModal = useCallback((title: ReactNode, content: ReactNode | undefined) => {
    setModalTitle(title);
    setModalContent(content);
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setModalContent(undefined);
  }, []);

  return {
    modalTitle,
    modalOpen,
    modalContent,
    setModalContent,
    openModal,
    closeModal,
  };
};
