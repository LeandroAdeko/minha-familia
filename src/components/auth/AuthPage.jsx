import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, UserPlus, ChevronRight, Share2, Heart, ShieldCheck } from 'lucide-react';
import { loginWithGoogle } from '../../firebase/auth';
import { Button } from '../ui';

const Container = styled.div`
  width: 100vw;
  height: 100vh;
  background-color: var(--app-bg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
`;

const Card = styled(motion.div)`
  width: 90%;
  max-width: 400px;
  background: white;
  border-radius: 32px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(68, 45, 28, 0.1);
  display: flex;
  flex-direction: column;
  height: 85vh;
  max-height: 800px;
`;

const TopSection = styled.div`
  flex: 1;
  background-color: #d1d5db; /* Grey placeholder as requested in print */
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
`;

/* Visual representation of nodes as requested */
const NodeVisual = styled.div`
  width: 100%;
  height: 100%;
  position: absolute;
  background: radial-gradient(circle at center, #94a3b8 1px, transparent 1px);
  background-size: 30px 30px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Circle = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: var(--app-surface);
  border: 4px solid white;
  z-index: 2;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
`;

const Line = styled.div`
  position: absolute;
  width: 120px;
  height: 2px;
  background-color: white;
  transform: ${props => props.rotate || '0deg'};
  z-index: 1;
`;

const ContentSection = styled.div`
  padding: 32px;
  background: white;
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const TitleGroup = styled.div`
  text-align: center;
`;

const Title = styled.h1`
  font-size: 1.8rem;
  color: var(--text-primary);
  margin-bottom: 8px;
  font-weight: 800;
  
  span {
    color: var(--primary);
  }
`;

const Subtitle = styled.p`
  color: var(--secondary);
  font-size: 0.95rem;
`;

const ActionButton = styled(Button)`
  border: ${props => props.variant === 'outline' ? '2px solid #e2e8f0' : 'none'};
  background-color: ${props => props.variant === 'outline' ? 'white' : 'var(--primary)'};
  color: ${props => props.variant === 'outline' ? 'var(--text-primary)' : 'white'};

  &:hover {
    box-shadow: 0 4px 12px rgba(68, 45, 28, 0.15);
  }
`;

const GoogleButton = styled(ActionButton)`
  background-color: white;
  border: 2px solid #e2e8f0;
  color: var(--text-primary);
`;

const InfoCard = styled(motion.div)`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 16px;
  padding: 20px;
`;

const OnboardingIcon = styled.div`
  width: 64px;
  height: 64px;
  border-radius: 20px;
  background-color: var(--app-surface);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary);
`;

const AuthPage = ({ onLoginSuccess }) => {
  const [view, setView] = useState('onboarding'); // 'onboarding' or 'login'

  const handleGoogleLogin = async () => {
    try {
      const user = await loginWithGoogle();
      if (onLoginSuccess) onLoginSuccess(user);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const steps = [
    {
      icon: <Share2 />,
      title: "Conecte sua História",
      description: "Mantenha vivas as memórias de quem veio antes de você."
    },
    {
      icon: <Heart />,
      title: "Laços Eternos",
      description: "Descubra conexões e parentescos que você nem imaginava."
    },
    {
      icon: <ShieldCheck />,
      title: "Seguro e Privado",
      description: "Seus dados familiares protegidos para as futuras gerações."
    }
  ];

  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setView('login');
    }
  };

  return (
    <Container>
      <Card
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <AnimatePresence mode="wait">
          {view === 'onboarding' ? (
            <motion.div
              key="onboarding"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
            >
              <TopSection style={{ backgroundColor: 'white' }}>
                <InfoCard
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <OnboardingIcon>
                    {steps[currentStep].icon}
                  </OnboardingIcon>
                  <TitleGroup>
                    <Title>{steps[currentStep].title}</Title>
                    <Subtitle>{steps[currentStep].description}</Subtitle>
                  </TitleGroup>
                </InfoCard>
              </TopSection>

              <ContentSection>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                  {steps.map((_, i) => (
                    <div 
                      key={i} 
                      style={{ 
                        width: i === currentStep ? '24px' : '8px', 
                        height: '8px', 
                        borderRadius: '4px', 
                        backgroundColor: i === currentStep ? 'var(--primary)' : '#e2e8f0',
                        transition: 'all 0.3s'
                      }} 
                    />
                  ))}
                </div>
                <ActionButton variant="primary" onClick={nextStep}>
                  {currentStep === steps.length - 1 ? 'Get Started' : 'Próximo'}
                  <ChevronRight size={18} />
                </ActionButton>
              </ContentSection>
            </motion.div>
          ) : (
            <motion.div
              key="login"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
            >
              <TopSection>
                <NodeVisual>
                  <Line rotate="45deg" />
                  <Line rotate="-45deg" />
                  <Circle />
                </NodeVisual>
              </TopSection>

              <ContentSection>
                <TitleGroup>
                  <Title>Bem-vindo ao <br /> <span>Nossa Família</span></Title>
                  <Subtitle>Desenhe sua árvore genealógica conosco.</Subtitle>
                </TitleGroup>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <GoogleButton onClick={handleGoogleLogin}>
                    <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" width="18" alt="Google" />
                    Entrar com Google
                  </GoogleButton>
                  
                  <div style={{ display: 'flex', alignItems: 'center', margin: '8px 0' }}>
                    <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
                    <span style={{ padding: '0 12px', fontSize: '0.8rem', color: '#94a3b8' }}>ou</span>
                    <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
                  </div>

                  <ActionButton variant="outline">
                    <UserPlus size={18} />
                    Criar conta com E-mail
                  </ActionButton>
                </div>

                <div style={{ marginTop: 'auto' }}>
                  <ActionButton variant="primary" onClick={() => alert('Em breve!')}>
                    Login
                  </ActionButton>
                </div>
              </ContentSection>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </Container>
  );
};

export default AuthPage;
