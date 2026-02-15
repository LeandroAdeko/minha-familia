import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { User, Calendar, FileText, ChevronRight } from 'lucide-react';
import { Input, TextArea, Label, Button } from '../ui';
import { createInitialTree } from '../../firebase/db';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 2rem;
  background: var(--app-bg);
  color: var(--text-primary);
`;

const FormCard = styled(motion.div)`
  background: white;
  border: 1px solid var(--app-surface);
  border-radius: 24px;
  padding: 3rem;
  width: 100%;
  max-width: 500px;
  box-shadow: 0 20px 40px rgba(68, 45, 28, 0.1);
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
  text-align: center;
  color: var(--text-primary);
`;

const Subtitle = styled.p`
  text-align: center;
  color: var(--secondary);
  margin-bottom: 2.5rem;
  font-size: 1.1rem;
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;



const OnboardingPage = ({ user, onComplete }) => {
  const [formData, setFormData] = useState({
    name: user.displayName || '',
    birthDate: '',
    bio: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) return;

    try {
      setLoading(true);
      const updatedUser = await createInitialTree(user, formData);
      onComplete(updatedUser);
    } catch (error) {
      console.error("Onboarding failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <FormCard
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Title>Bem-vindo ao Minha Família</Title>
        <Subtitle>Vamos começar criando o seu perfil.</Subtitle>

        <form onSubmit={handleSubmit}>
          <FormGroup>
            <Label><User size={16} /> Seu Nome Completo</Label>
            <Input 
              type="text" 
              placeholder="Ex: Leandro Vitor Lopes da Silva"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </FormGroup>

          <FormGroup>
            <Label><Calendar size={16} /> Data de Nascimento</Label>
            <Input 
              type="date" 
              value={formData.birthDate}
              onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
            />
          </FormGroup>

          <FormGroup>
            <Label><FileText size={16} /> Uma breve bio (sobre você)</Label>
            <TextArea 
              placeholder="Conte um pouco sobre sua história..."
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              maxLength={240}
            />
          </FormGroup>

          <Button
            as={motion.button}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
          >
            {loading ? 'Criando sua raiz...' : 'Começar minha árvore'} <ChevronRight size={20} />
          </Button>
        </form>
      </FormCard>
    </Container>
  );
};

export default OnboardingPage;
