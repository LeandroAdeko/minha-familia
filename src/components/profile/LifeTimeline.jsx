import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, PenSquare, Trash2, Eye, EyeOff } from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';

const TimelineContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
`;

const ItemWrapper = styled.div`
  display: flex;
  gap: 16px;
  position: relative;
`;

const DateColumn = styled.div`
  width: 80px;
  flex-shrink: 0;
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--secondary);
  padding-top: 12px;
  text-align: right;
`;

const ContentCard = styled(motion.div)`
  flex-grow: 1;
  background: white;
  border-radius: 16px;
  padding: 12px 16px;
  cursor: pointer;
  border: 1px solid var(--app-surface);
  transition: background 0.2s;
  position: relative;

  &:hover {
    background: var(--app-surface);
    
    .edit-btn {
      opacity: 1;
    }
  }
`;

const ActionsContainer = styled.div`
  position: absolute;
  top: 12px;
  right: 40px;
  display: flex;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.2s;
  z-index: 5;

  ${ContentCard}:hover & {
    opacity: 1;
  }
`;

const ActionButton = styled.button`
  background: transparent;
  border: none;
  color: var(--secondary);
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: rgba(0, 0, 0, 0.05);
    color: var(--primary);
  }
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const Title = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 0.95rem;
  color: var(--text-primary);
`;

const Description = styled(motion.div)`
  font-size: 0.85rem;
  color: var(--secondary);
  padding-top: 8px;
  line-height: 1.5;
  overflow: hidden;
`;


const TimelineItem = ({ item, isOpen, onClick, onEdit, onDelete, onToggleHidden, isOwner }) => {
  return (
    <ItemWrapper>
      <DateColumn>{formatDate(item.date)} {item.isHidden && isOwner && '(Oculto)'}</DateColumn>
      <ContentCard 
        onClick={onClick}
        animate={{ 
          backgroundColor: isOpen ? 'var(--app-surface)' : 'white',
          opacity: item.isHidden ? 0.6 : 1
        }}
      >
        {isOwner && (
          <ActionsContainer onClick={(e) => e.stopPropagation()}>
             {onToggleHidden && (
              <ActionButton 
                onClick={() => onToggleHidden(item)}
                title={item.isHidden ? "Mostrar para todos" : "Ocultar de outros"}
              >
                {item.isHidden ? <EyeOff size={14} /> : <Eye size={14} />}
              </ActionButton>
            )}
            {onEdit && (
              <ActionButton 
                onClick={() => onEdit(item)}
                title="Editar"
              >
                <PenSquare size={14} />
              </ActionButton>
            )}
            {onDelete && (
              <ActionButton 
                onClick={() => onDelete(item.id)}
                title="Excluir"
                style={{ color: '#ff4d4d' }}
              >
                <Trash2 size={14} />
              </ActionButton>
            )}
          </ActionsContainer>
        )}
        <Header>
          <Title>
            <span>{item.emoji}</span>
            {item.title}
          </Title>
          <motion.div animate={{ rotate: isOpen ? 180 : 0 }}>
            <ChevronDown size={16} color="var(--secondary)" />
          </motion.div>
        </Header>
        <AnimatePresence>
          {isOpen && (
            <Description
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
            >
              {item.description}
            </Description>
          )}
        </AnimatePresence>
      </ContentCard>
    </ItemWrapper>
  );
};

const EmptyTimeline = styled.div`
  color: var(--secondary);
  font-style: italic;
  font-size: 0.9rem;
  padding: 20px;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 12px;
  text-align: center;
`;

const LifeTimeline = ({ milestones, onEdit, onDelete, onToggleHidden, isOwner }) => {
  const [openIndex, setOpenIndex] = useState(0);

  if (!milestones || milestones.length === 0) {
    return <EmptyTimeline>Nenhum marco histórico registrado para esta pessoa.</EmptyTimeline>;
  }

  return (
    <TimelineContainer>
      {milestones.map((item, index) => (
        <TimelineItem
          key={item.id || index}
          item={item}
          isOpen={openIndex === index}
          onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleHidden={onToggleHidden}
          isOwner={isOwner}
        />
      ))}
    </TimelineContainer>
  );
};

export default LifeTimeline;
