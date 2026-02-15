import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Sparkles, X, ChevronRight, User } from 'lucide-react';
import { Button, Input, Label, TextArea } from '../ui';
import { createProfileInExistingTree } from '../../firebase/db';

const BannerContainer = styled(motion.div)`
  position: fixed;
  top: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1500;
  width: calc(100% - 48px);
  max-width: 600px;
`;

const GlassBanner = styled.div`
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(240, 80, 154, 0.2);
  border-radius: 20px;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 8px 32px rgba(68, 45, 28, 0.1);
  gap: 16px;

  @media (max-width: 500px) {
    flex-direction: column;
    text-align: center;
    padding: 20px;
  }
`;

const Content = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  
  .icon-wrapper {
    width: 40px;
    height: 40px;
    background: var(--app-surface);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--primary);
  }

  .text {
    flex: 1;
    h4 {
      margin: 0;
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    p {
      margin: 2px 0 0 0;
      font-size: 0.85rem;
      color: var(--secondary);
    }
  }
`;

const CreateModalOverlay = styled(motion.div)`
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
  padding: 24px;
`;

const ModalCard = styled(motion.div)`
  background: white;
  width: 100%;
  max-width: 450px;
  border-radius: 28px;
  padding: 32px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
`;

const MissingProfileBanner = ({ user, onProfileCreated }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user.displayName || '',
    birthDate: '',
    bio: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) return;

    try {
      setLoading(true);
      const updatedUser = await createProfileInExistingTree(user, formData, user.current_tree_id);
      setIsModalOpen(false);
      if (onProfileCreated) onProfileCreated(updatedUser);
    } catch (error) {
      console.error("Failed to create profile:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <BannerContainer
        initial={{ y: -100, x: '-50%', opacity: 0 }}
        animate={{ y: 0, x: '-50%', opacity: 1 }}
        exit={{ y: -100, x: '-50%', opacity: 0 }}
      >
        <GlassBanner>
          <Content>
            <div className="icon-wrapper">
              <Sparkles size={24} />
            </div>
            <div className="text">
              <h4>Sua história começa aqui</h4>
              <p>Você ainda não tem um perfil nesta árvore. Crie o seu agora!</p>
            </div>
          </Content>
          <Button 
            onClick={() => setIsModalOpen(true)}
            style={{ padding: '8px 16px', fontSize: '0.85rem', whiteSpace: 'nowrap' }}
          >
            Criar meu Perfil
            <UserPlus size={16} />
          </Button>
        </GlassBanner>
      </BannerContainer>

      <AnimatePresence>
        {isModalOpen && (
          <CreateModalOverlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsModalOpen(false)}
          >
            <ModalCard
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>Criar seu Perfil</h2>
                <X 
                  size={24} 
                  style={{ cursor: 'pointer', color: 'var(--secondary)' }} 
                  onClick={() => setIsModalOpen(false)} 
                />
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <Label><User size={16} /> Seu Nome Completo</Label>
                  <Input 
                    type="text" 
                    placeholder="Ex: Leandro Vitor Lopes"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <Label>Data de Nascimento</Label>
                  <Input 
                    type="date" 
                    value={formData.birthDate}
                    onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <Label>Uma breve bio</Label>
                  <TextArea 
                    placeholder="Sobre você..."
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    maxLength={240}
                  />
                </div>

                <Button
                  disabled={loading}
                  style={{ marginTop: '12px' }}
                >
                  {loading ? 'Criando...' : 'Confirmar e Começar'}
                  <ChevronRight size={18} />
                </Button>
              </form>
            </ModalCard>
          </CreateModalOverlay>
        )}
      </AnimatePresence>
    </>
  );
};

export default MissingProfileBanner;
