import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Calendar, Type, Smile, FileText } from 'lucide-react';

const Overlay = styled(motion.div)`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
`;

const ModalContainer = styled(motion.div)`
  background: var(--app-bg);
  width: 100%;
  max-width: 500px;
  border-radius: 24px;
  border: 1px solid var(--app-surface);
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  overflow: hidden;
  color: var(--text-primary);
`;

const ModalHeader = styled.div`
  padding: 24px 24px 10px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--app-surface);
  margin-bottom: 24px;

  h3 {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 700;
  }
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  color: var(--secondary);
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;

  &:hover {
    background: var(--app-surface);
    color: var(--text-primary);
  }
`;

const Form = styled.form`
  padding: 0 24px 24px 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--secondary);
  margin-left: 4px;
`;

const InputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;

  svg {
    position: absolute;
    left: 16px;
    color: var(--secondary);
    pointer-events: none;
  }
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 16px 12px 48px;
  background: var(--app-surface);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  color: var(--text-primary);
  font-size: 1rem;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: var(--primary);
    background: rgba(255, 255, 255, 0.05);
  }

  &::placeholder {
    color: rgba(255, 255, 255, 0.2);
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 12px 16px 12px 48px;
  background: var(--app-surface);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  color: var(--text-primary);
  font-size: 1rem;
  min-height: 100px;
  resize: vertical;
  transition: all 0.2s;
  font-family: inherit;

  &:focus {
    outline: none;
    border-color: var(--primary);
    background: rgba(255, 255, 255, 0.05);
  }

  &::placeholder {
    color: rgba(255, 255, 255, 0.2);
  }
`;

const SubmitButton = styled.button`
  background: var(--primary);
  color: white;
  border: none;
  padding: 16px;
  border-radius: 16px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 8px;
  transition: all 0.2s;

  &:hover {
    filter: brightness(1.1);
    transform: translateY(-2px);
  }

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
    transform: none;
  }
`;

const ErrorMessage = styled.span`
  color: #ff4d4d;
  font-size: 0.8rem;
  margin-left: 4px;
`;

const EmojiInput = styled(Input)`
  padding-left: 16px;
  text-align: center;
  font-size: 1.5rem;
`;

const AddMilestoneModal = ({ isOpen, onClose, onAdd, initialData = null }) => {
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    description: '',
    emoji: '📅',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          id: initialData.id,
          title: initialData.title || '',
          date: initialData.date || '',
          description: initialData.description || '',
          emoji: initialData.emoji || '📅',
          type: initialData.type || 'custom',
        });
      } else {
        setFormData({
          title: '',
          date: new Date().toISOString().split('T')[0],
          description: '',
          emoji: '📅',
          type: 'custom',
        });
      }
      setErrors({});
    }
  }, [isOpen, initialData]);

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Título é obrigatório';
    if (!formData.date) newErrors.date = 'Data é obrigatória';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onAdd(formData);
      onClose();
    } catch (error) {
      console.error('Error adding milestone:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <Overlay
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <ModalContainer
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          <ModalHeader>
            <h3>{initialData ? 'Editar Marco' : 'Novo Marco'}</h3>
            <CloseButton onClick={onClose}>
              <X size={24} />
            </CloseButton>
          </ModalHeader>

          <Form onSubmit={handleSubmit}>
            <FormGroup>
              <Label>Título {errors.title && <ErrorMessage>{errors.title}</ErrorMessage>}</Label>
              <InputWrapper>
                <Type size={18} />
                <Input
                  type="text"
                  placeholder="Ex: Formatura, Casamento, Mudança..."
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  autoFocus
                />
              </InputWrapper>
            </FormGroup>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px', gap: '16px' }}>
              <FormGroup>
                <Label>Data {errors.date && <ErrorMessage>{errors.date}</ErrorMessage>}</Label>
                <InputWrapper>
                  <Calendar size={18} />
                  <Input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </InputWrapper>
              </FormGroup>

              <FormGroup>
                <Label>Emoji</Label>
                <InputWrapper>
                  <EmojiInput
                    type="text"
                    maxLength="2"
                    value={formData.emoji}
                    onChange={(e) => setFormData({ ...formData, emoji: e.target.value })}
                  />
                </InputWrapper>
              </FormGroup>
            </div>

            <FormGroup>
              <Label>Descrição</Label>
              <InputWrapper>
                <FileText size={18} style={{ top: '16px' }} />
                <TextArea
                  placeholder="Conte mais detalhes sobre este momento importante..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </InputWrapper>
            </FormGroup>

            <SubmitButton type="submit" disabled={isSubmitting}>
              <Save size={20} />
              {isSubmitting ? 'Salvando...' : 'Salvar Marco'}
            </SubmitButton>
          </Form>
        </ModalContainer>
      </Overlay>
    </AnimatePresence>
  );
};

export default AddMilestoneModal;
