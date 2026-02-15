import React, { createContext, useContext, useState, useCallback } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertCircle, CheckCircle, Info } from 'lucide-react';

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

const ToastContainer = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 10000;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 400px;
`;

const ToastItem = styled(motion.div)`
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: flex-start;
  gap: 12px;
  border-left: 4px solid ${props => {
    switch (props.type) {
      case 'error': return 'var(--error)';
      case 'success': return '#10b981';
      case 'info': return '#3b82f6';
      default: return 'var(--primary)';
    }
  }};
`;

const IconWrapper = styled.div`
  flex-shrink: 0;
  color: ${props => {
    switch (props.type) {
      case 'error': return 'var(--error)';
      case 'success': return '#10b981';
      case 'info': return '#3b82f6';
      default: return 'var(--primary)';
    }
  }};
`;

const Content = styled.div`
  flex: 1;
  
  h4 {
    margin: 0 0 4px 0;
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--text-primary);
  }
  
  p {
    margin: 0;
    font-size: 0.85rem;
    color: var(--secondary);
    line-height: 1.4;
  }
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: var(--secondary);
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  
  &:hover {
    color: var(--text-primary);
  }
`;

const getIcon = (type) => {
  switch (type) {
    case 'error':
      return <AlertCircle size={20} />;
    case 'success':
      return <CheckCircle size={20} />;
    case 'info':
      return <Info size={20} />;
    default:
      return <Info size={20} />;
  }
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 5000) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const showError = useCallback((message) => {
    addToast(message, 'error');
  }, [addToast]);

  const showSuccess = useCallback((message) => {
    addToast(message, 'success');
  }, [addToast]);

  const showInfo = useCallback((message) => {
    addToast(message, 'info');
  }, [addToast]);

  return (
    <ToastContext.Provider value={{ addToast, showError, showSuccess, showInfo }}>
      {children}
      <ToastContainer>
        <AnimatePresence>
          {toasts.map(toast => (
            <ToastItem
              key={toast.id}
              type={toast.type}
              initial={{ opacity: 0, x: 100, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.8 }}
              transition={{ duration: 0.2 }}
            >
              <IconWrapper type={toast.type}>
                {getIcon(toast.type)}
              </IconWrapper>
              <Content>
                <h4>
                  {toast.type === 'error' && 'Erro'}
                  {toast.type === 'success' && 'Sucesso'}
                  {toast.type === 'info' && 'Informação'}
                </h4>
                <p>{toast.message}</p>
              </Content>
              <CloseButton onClick={() => removeToast(toast.id)}>
                <X size={18} />
              </CloseButton>
            </ToastItem>
          ))}
        </AnimatePresence>
      </ToastContainer>
    </ToastContext.Provider>
  );
};
