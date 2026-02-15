import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Link as LinkIcon, Check } from 'lucide-react';
import { Input, Button, Label } from '../ui';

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
  max-width: 440px;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(68, 45, 28, 0.15);
  display: flex;
  flex-direction: column;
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
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const TabGroup = styled.div`
  display: flex;
  background: var(--app-bg);
  padding: 4px;
  border-radius: 12px;
  gap: 4px;
`;

const Tab = styled.button`
  flex: 1;
  padding: 8px;
  border-radius: 8px;
  border: none;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  background: ${props => props.active ? 'white' : 'transparent'};
  color: ${props => props.active ? 'var(--text-primary)' : 'var(--secondary)'};
  box-shadow: ${props => props.active ? '0 2px 4px rgba(0,0,0,0.05)' : 'none'};
  transition: all 0.2s;
`;

const InvitationTypes = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
`;

const TypeOption = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-radius: 16px;
  border: 2px solid ${props => props.active ? 'var(--primary)' : 'var(--app-surface)'};
  background: ${props => props.active ? 'rgba(151, 67, 21, 0.05)' : 'white'};
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: var(--primary);
  }

  .icon-box {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: var(--app-bg);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--primary);
  }

  .text-box {
    flex: 1;
    h4 {
      margin: 0;
      font-size: 0.95rem;
      color: var(--text-primary);
    }
    p {
      margin: 0;
      font-size: 0.8rem;
      color: #64748b;
    }
  }

  .radio {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    border: 2px solid ${props => props.active ? 'var(--primary)' : 'var(--app-surface)'};
    display: flex;
    align-items: center;
    justify-content: center;
    .inner {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--primary);
      display: ${props => props.active ? 'block' : 'none'};
    }
  }
`;



const AddRelativeModal = ({ isOpen, onClose, targetPerson, type, onAdd }) => {
  const [name, setName] = useState('');
  const [method, setMethod] = useState('manual'); // 'manual' or 'invite'
  const [inviteType, setInviteType] = useState('email'); // 'email' or 'link'
  const [email, setEmail] = useState('');
  const [partnerType, setPartnerType] = useState('MARRIED'); // Default to married

  if (!isOpen) return null;

  const handleSubmit = () => {
    onAdd({
      name,
      method,
      inviteType,
      email,
      targetPersonId: targetPerson.id,
      relationType: type, // 'ancestor', 'descendant', or 'partner'
      partnerType: type === 'partner' ? partnerType : null
    });
    setName('');
    setEmail('');
    onClose();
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
            <h2>
              {type === 'ancestor' && 'Adicionar Ancestral'}
              {type === 'descendant' && 'Plantar Semente'}
              {type === 'partner' && 'Adicionar Parceiro(a)'}
            </h2>
            <CloseButton onClick={onClose}><X size={20} /></CloseButton>
          </Header>

          <Content>
            <FormGroup>
              <Label>Nome do Familiar</Label>
              <Input 
                placeholder="Ex: Maria de Souza" 
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </FormGroup>

            {type === 'partner' && (
              <FormGroup>
                <Label>Tipo de Relacionamento</Label>
                <TabGroup>
                  <Tab active={partnerType === 'MARRIED'} onClick={() => setPartnerType('MARRIED')}>
                    Casado(a)
                  </Tab>
                  <Tab active={partnerType === 'FIANCE'} onClick={() => setPartnerType('FIANCE')}>
                    Noivo(a)
                  </Tab>
                  <Tab active={partnerType === 'DATING'} onClick={() => setPartnerType('DATING')}>
                    Namorando
                  </Tab>
                </TabGroup>
              </FormGroup>
            )}

            <FormGroup>
              <label>Como deseja adicionar?</label>
              <TabGroup>
                <Tab active={method === 'manual'} onClick={() => setMethod('manual')}>
                  Eu mesmo cadastro
                </Tab>
                <Tab active={method === 'invite'} onClick={() => setMethod('invite')}>
                  Convidar pessoa
                </Tab>
              </TabGroup>
            </FormGroup>

            {method === 'invite' && (
              <InvitationTypes>
                <TypeOption 
                  active={inviteType === 'email'} 
                  onClick={() => setInviteType('email')}
                >
                  <div className="icon-box"><Mail size={20} /></div>
                  <div className="text-box">
                    <h4>Por Email</h4>
                    <p>Enviaremos um convite direto.</p>
                  </div>
                  <div className="radio"><div className="inner" /></div>
                </TypeOption>

                <TypeOption 
                  active={inviteType === 'link'} 
                  onClick={() => setInviteType('link')}
                >
                  <div className="icon-box"><LinkIcon size={20} /></div>
                  <div className="text-box">
                    <h4>Link de Convite</h4>
                    <p>Copie e envie por onde quiser.</p>
                  </div>
                  <div className="radio"><div className="inner" /></div>
                </TypeOption>

                {inviteType === 'email' && (
                  <FormGroup style={{ marginTop: '8px' }}>
                    <Label>Email do Convidado</Label>
                    <Input 
                      type="email" 
                      placeholder="email@exemplo.com" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </FormGroup>
                )}
              </InvitationTypes>
            )}

            <Button 
              disabled={!name || (method === 'invite' && inviteType === 'email' && !email)}
              onClick={handleSubmit}
            >
              {method === 'invite' ? 'Enviar Convite' : 'Criar Membro'}
              <Check size={18} />
            </Button>
          </Content>
        </Modal>
      </Overlay>
    </AnimatePresence>
  );
};

export default AddRelativeModal;
