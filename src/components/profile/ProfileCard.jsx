import React from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { User, FileText, CheckCircle2, Plus, X } from 'lucide-react';

const Overlay = styled(motion.div)`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const CardContainer = styled(motion.div)`
  background: var(--app-bg);
  width: 100%;
  max-width: 320px;
  border-radius: 32px;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(68, 45, 28, 0.3);
  position: relative;
  color: var(--text-primary);
  font-family: 'Inter', sans-serif;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 16px;
  right: 16px;
  background: rgba(68, 45, 28, 0.3);
  border: none;
  color: white;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  transition: background 0.2s;
  &:hover {
    background: rgba(68, 45, 28, 0.5);
  }
`;

const ProfileImage = styled.div`
  width: calc(100% - 24px);
  height: 280px;
  margin: 12px;
  border-radius: 24px;
  background-image: url(${props => props.src || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1000&auto=format&fit=crop'});
  background-size: cover;
  background-position: center;
`;

const Content = styled.div`
  padding: 0 24px 24px 24px;
`;

const NameRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  h2 {
    font-size: 1.5rem;
    font-weight: 700;
    margin: 0;
    color: var(--text-primary);
  }
  svg {
    color: var(--primary);
  }
`;

const Bio = styled.p`
  font-size: 0.9rem;
  color: #94a3b8;
  line-height: 1.5;
  margin-bottom: 24px;
`;

const StatsRow = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 24px;
`;

const Stat = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  color: #64748b;
  font-size: 0.9rem;
  span {
    color: var(--text-primary);
    font-weight: 600;
  }
`;

const FollowButton = styled.button`
  width: 100%;
  background: var(--text-primary);
  border: 1px solid var(--text-primary);
  color: white;
  padding: 12px;
  border-radius: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: background 0.2s;
  &:hover {
    background: var(--primary);
    border-color: var(--primary);
  }
`;

const ProfileCard = ({ person, onClose }) => {
  if (!person) return null;

  return (
    <AnimatePresence>
      <Overlay
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <CardContainer
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          <CloseButton onClick={onClose}>
            <X size={18} />
          </CloseButton>
          <ProfileImage src={person.image} />
          <Content>
            <NameRow>
              <h2>{person.label}</h2>
              <CheckCircle2 size={24} fill="var(--primary)" color="white" />
            </NameRow>
            <Bio>
              {person.bio || "Membro da família que valoriza a história e as conexões geracionais."}
            </Bio>
            <StatsRow>
              <Stat>
                <User size={18} />
                <span>312</span>
              </Stat>
              <Stat>
                <FileText size={18} />
                <span>48</span>
              </Stat>
            </StatsRow>
            <FollowButton>
              Follow <Plus size={18} />
            </FollowButton>
          </Content>
        </CardContainer>
      </Overlay>
    </AnimatePresence>
  );
};

export default ProfileCard;
