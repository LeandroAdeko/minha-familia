import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Trash2, AlertTriangle } from 'lucide-react';
import { Input, Button, Label, TextArea } from '../ui';

const Overlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
`;

const Modal = styled(motion.div)`
  background: white;
  width: 100%;
  max-width: 500px;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(68, 45, 28, 0.15);
  display: flex;
  flex-direction: column;
  max-height: 90vh;
`;

const Header = styled.div`
  padding: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--app-surface);

  h2 {
    margin: 0;
    font-size: 1.25rem;
    color: var(--text-primary);
  }
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: var(--text-primary);
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  &:hover {
    background: var(--app-surface);
  }
`;

const Content = styled.div`
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const EditProfileModal = ({ isOpen, onClose, person, onSave, onDelete }) => {
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    birth_date: '',
    death_date: '',
    birth_place: '',
    phone: '',
    email: '',
    blood_type: ''
  });

  useEffect(() => {
    if (person) {
      setFormData({
        name: person.name || '',
        bio: person.bio || '',
        birth_date: person.birth_date || '',
        death_date: person.death_date || '',
        birth_place: person.birth_place || '',
        phone: person.phone || '',
        email: person.email || '',
        blood_type: person.blood_type || ''
      });
    }
  }, [person]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
      onSave(formData);
      onClose();
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(person.id);
    }
  };

  return (
    <AnimatePresence>
      <Overlay
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <Modal
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          <Header>
            <h2>Editar Perfil</h2>
            <CloseButton onClick={onClose}><X size={20} /></CloseButton>
          </Header>

          <Content>
            <FormGroup>
              <Label>Nome Completo</Label>
              <Input 
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Nome do familiar"
              />
            </FormGroup>

            <FormGroup>
              <Label>Bio / Sobre</Label>
              <TextArea 
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Uma breve descrição..."
                rows={3}
              />
            </FormGroup>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <FormGroup>
                <Label>Data de Nascimento ☀️</Label>
                <Input 
                  type="date"
                  name="birth_date"
                  value={formData.birth_date}
                  onChange={handleChange}
                />
              </FormGroup>

              <FormGroup>
                <Label>Data de Falecimento 🕊️</Label>
                <Input 
                  type="date"
                  name="death_date"
                  value={formData.death_date}
                  onChange={handleChange}
                />
              </FormGroup>
            </div>

            <FormGroup>
              <Label>Local de Nascimento 📍</Label>
              <Input 
                name="birth_place"
                value={formData.birth_place}
                onChange={handleChange}
                placeholder="Cidade, Estado, País"
              />
            </FormGroup>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <FormGroup>
                <Label>Telefone 📞</Label>
                <Input 
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="(00) 00000-0000"
                />
              </FormGroup>

              <FormGroup>
                <Label>Tipo Sanguíneo 🩸</Label>
                <Input 
                  name="blood_type"
                  value={formData.blood_type}
                  onChange={handleChange}
                  placeholder="Ex: O+"
                />
              </FormGroup>
            </div>
            
            <FormGroup>
              <Label>Email 📧</Label>
              <Input 
                 type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="email@exemplo.com"
              />
            </FormGroup>
            
            <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Button onClick={handleSubmit}>
                Salvar Alterações
                <Check size={18} />
              </Button>

              {onDelete && !showConfirmDelete && (
                <Button 
                  onClick={() => setShowConfirmDelete(true)}
                  style={{ 
                    background: 'none', 
                    color: '#ff4d4d', 
                    border: '1px solid rgba(255, 77, 77, 0.2)',
                    fontSize: '0.85rem'
                  }}
                >
                  <Trash2 size={16} />
                  Deletar Perfil
                </Button>
              )}

              {showConfirmDelete && (
                <div style={{ 
                  padding: '16px', 
                  borderRadius: '16px', 
                  background: 'rgba(255, 77, 77, 0.05)', 
                  border: '1px solid rgba(255, 77, 77, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ff4d4d', fontWeight: 'bold', fontSize: '0.9rem' }}>
                    <AlertTriangle size={18} />
                    Tem certeza?
                  </div>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--secondary)' }}>
                    Esta ação é permanente e removerá todas as relações e marcos deste perfil da árvore.
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <Button 
                      onClick={handleDelete}
                      style={{ background: '#ff4d4d', fontSize: '0.8rem', padding: '8px' }}
                    >
                      Sim, Deletar
                    </Button>
                    <Button 
                      onClick={() => setShowConfirmDelete(false)}
                      style={{ background: 'var(--app-bg)', color: 'var(--text-primary)', fontSize: '0.8rem', padding: '8px' }}
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </Content>
        </Modal>
      </Overlay>
    </AnimatePresence>
  );
};

export default EditProfileModal;
