import React from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Users, Heart, CheckCircle2, Plus, PenSquare, MapPin, Sparkles, Droplet, Clock } from 'lucide-react';
import { formatDate, formatTime, getZodiacSign } from '../../utils/dateUtils';
import LifeTimeline from './LifeTimeline';
import AddMilestoneModal from './AddMilestoneModal';
import { addMilestone, updateMilestone, deleteMilestone, getPartner, updatePerson, RELATIONSHIP_TYPES } from '../../firebase/db';
import EditProfileModal from './EditProfileModal';

const Overlay = styled(motion.div)`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 40px;
`;

const Container = styled(motion.div)`
  background: var(--app-bg);
  width: 100%;
  max-width: 1000px;
  max-height: 90vh;
  border-radius: 40px;
  display: grid;
  grid-template-columns: 350px 1fr;
  overflow: hidden;
  box-shadow: 0 50px 100px -20px rgba(68, 45, 28, 0.2);
  border: 1px solid var(--app-surface);
  color: var(--text-primary);
  position: relative;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    max-height: 95vh;
    overflow-y: auto;
  }
`;

const LeftPanel = styled.div`
  padding: 32px;
  background: var(--app-surface);
  border-right: 1px solid rgba(68, 45, 28, 0.05);
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const RightPanel = styled.div`
  padding: 40px;
  background: var(--app-bg);
  overflow-y: auto;
`;

const ProfileImage = styled.div`
  width: 100%;
  height: 280px;
  border-radius: 24px;
  background-image: url(${props => props.src});
  background-size: cover;
  background-position: center;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 24px;
  right: 24px;
  background: rgba(68, 45, 28, 0.05);
  border: none;
  color: var(--text-primary);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  &:hover {
    background: rgba(68, 45, 28, 0.1);
  }
`;

const NameSection = styled.div`
  h2 {
    font-size: 1.8rem;
    font-weight: 700;
    margin: 0 0 4px 0;
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--text-primary);
  }
  p {
    color: var(--secondary);
    font-size: 0.95rem;
    line-height: 1.5;
    margin: 0;
  }
`;

const InfoSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
`;

const InfoTitle = styled.h3`
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0;
`;

const InfoItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--text-primary);
  font-size: 0.9rem;
  
  svg {
    color: var(--primary);
    flex-shrink: 0;
  }

  .label {
    color: var(--secondary);
    margin-right: 4px;
  }
`;

const InfoText = styled.div`
  color: var(--text-primary);
  font-size: 0.95rem;
  line-height: 1.6;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;

  span {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: rgba(68, 45, 28, 0.03);
    padding: 2px 8px;
    border-radius: 6px;
  }
`;

const SectionHeader = styled.div`
  margin-bottom: 32px;
  h3 {
    font-size: 2rem;
    font-weight: 700;
    margin: 0 0 4px 0;
  }
  p {
    color: var(--secondary);
    margin: 0;
  }
`;

const ActionsSection = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding-top: 24px;
  border-top: 1px solid rgba(68, 45, 28, 0.05);
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid var(--app-surface);
  background: white;
  color: var(--text-primary);
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: var(--app-surface);
    transform: translateY(-2px);
  }

  svg {
    color: var(--primary);
  }
`;

const ProfileOverlay = ({ person, onClose, onAddRelative, onMilestoneChange, currentUser }) => {
  if (!person) return null;


  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = React.useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
  const [editingMilestone, setEditingMilestone] = React.useState(null);
  const [milestones, setMilestones] = React.useState(person.milestones || []);
  const [partner, setPartner] = React.useState(null);
  const [personData, setPersonData] = React.useState(person);
  const isOwner = currentUser?.uid === person.owner_id;

  React.useEffect(() => {
    setPersonData(person);
  }, [person]);

  React.useEffect(() => {
    const loadPartner = async () => {
      if (person?.id && person?.tree_id) {
        const p = await getPartner(person.id, person.tree_id);
        if (p) {
          // Fetch partnet details if we have the ID, but for now let's just use what we have
          // We might need to fetch the person details for the partnerID to get the name if it's not in the relationship doc
          // The relationship doc doesn't have the name. We need to fetch it.
          // Wait, getPartner returns the relationship doc. It has person1_id and person2_id.
          // We need to fetch the OTHER person's data.
          // Let's do a quick fetch of the partner's basic info
          const { doc, getDoc } = await import("firebase/firestore");
          const { db } = await import("../../firebase/config");
          const partnerDocRef = doc(db, "people", p.partnerId);
          const partnerDoc = await getDoc(partnerDocRef);
          if (partnerDoc.exists()) {
            setPartner({ ...p, ...partnerDoc.data(), id: p.partnerId }); // Merge relationship data with person data
          }
        } else {
          setPartner(null);
        }
      }
    };
    
    setMilestones(person.milestones || []);
    loadPartner();
  }, [person.milestones, person.id]);

  const getRelationshipLabel = (type) => {
    switch (type) {
      case RELATIONSHIP_TYPES.MARRIED: return 'Casado(a) com';
      case RELATIONSHIP_TYPES.FIANCE: return 'Noivo(a) de';
      case RELATIONSHIP_TYPES.DATING: return 'Namorando';
      default: return 'Parceiro(a)';
    }
  };

  const handleAddMilestone = async (data) => {
    try {
      let result;
      if (data.id) {
        // Edit existing
        result = await updateMilestone(person.id, data.id, data);
        setMilestones(prev => prev.map(m => m.id === data.id ? { ...m, ...data } : m));
      } else {
        // Create new - Default hidden!
        const newMilestoneData = { ...data, isHidden: true };
        result = await addMilestone(person.id, newMilestoneData, person.tree_id, person.owner_id);
        const newMilestone = { ...newMilestoneData, id: result.id };
        setMilestones(prev => [...prev, newMilestone].sort((a, b) => new Date(a.date) - new Date(b.date)));
      }
      
      // Refresh tree in background if callback provided (optional)
      // if (onMilestoneChange) onMilestoneChange(); 
    } catch (error) {
      console.error("Error saving milestone:", error);
    }
  };

  const handleUpdateProfile = async (data) => {
    try {
      await updatePerson(person.id, data);
      setPersonData(prev => ({ ...prev, ...data }));
      if (onMilestoneChange) onMilestoneChange(); // Refresh tree
    } catch (error) {
      console.error("Failed to update profile:", error);
    }
  };

  const handleDeleteMilestone = async (milestoneId) => {
    try {
      if (window.confirm('Tem certeza que deseja excluir esse marco?')) {
        await deleteMilestone(person.id, milestoneId);
        setMilestones(prev => prev.filter(m => m.id !== milestoneId));
      }
    } catch (error) {
      console.error("Error deleting milestone:", error);
    }
  };

  const handleToggleHidden = async (milestone) => {
    try {
      const newHiddenState = !milestone.isHidden;
      await updateMilestone(person.id, milestone.id, { isHidden: newHiddenState });
      setMilestones(prev => prev.map(m => m.id === milestone.id ? { ...m, isHidden: newHiddenState } : m));
    } catch (error) {
       console.error("Error toggling hidden state:", error);
    }
  };

  const openAddModal = () => {
    setEditingMilestone(null);
    setIsMilestoneModalOpen(true);
  };

  const openEditModal = (milestone) => {
    setEditingMilestone(milestone);
    setIsMilestoneModalOpen(true);
  };



  const handleDeleteProfile = async () => {
    try {
      const { deletePerson } = await import('../../firebase/db');
      await deletePerson(person.id, person.tree_id, currentUser.uid);
      if (onMilestoneChange) onMilestoneChange(); // ProfileOverlay prop to refresh tree
      onClose();
    } catch (error) {
      console.error("Failed to delete person:", error);
    }
  };

  const birthTime = formatTime(personData.birth_date);
  const birthDateStr = formatDate(personData.birth_date);
  const deathDateStr = personData.death_date ? formatDate(personData.death_date) : null;

  return (
    <AnimatePresence>
      <Overlay
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <Container
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          <CloseButton onClick={onClose}>
            <X size={20} />
          </CloseButton>

          <LeftPanel>
            <ProfileImage src={personData.profile_image_url || personData.image} />
            <NameSection>
              <h2>
                {personData.name}
                {isOwner && (
                  <button 
                    onClick={() => setIsEditModalOpen(true)}
                    style={{ 
                      background: 'none', 
                      border: 'none', 
                      cursor: 'pointer',
                      padding: '4px',
                      color: 'var(--secondary)',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                    title="Editar perfil"
                  >
                    <PenSquare size={16} />
                  </button>
                )}
              </h2>
              <p>{personData.bio}</p>
            </NameSection>

            <InfoSection>
              <InfoTitle>Relacionamento</InfoTitle>
              {partner ? (
                <InfoItem>
                  <Heart size={18} fill="var(--primary)" fillOpacity={0.2} />
                  <span>
                    <span className="label">{getRelationshipLabel(partner.type)}:</span> 
                    {partner.name}
                  </span>
                </InfoItem>
              ) : (
                <InfoItem>
                  <Heart size={18} />
                  <span>Solteiro(a)</span>
                </InfoItem>
              )}
               {!partner && isOwner && (
                <ActionButton onClick={() => onAddRelative(person.id, 'partner')} style={{ marginTop: '8px', width: '100%' }}>
                  <Plus size={16} />
                  Adicionar Parceiro(a)
                </ActionButton>
              )}
            </InfoSection>


            <InfoSection>
              <InfoTitle>Informações Básicas</InfoTitle>
              <InfoText>
                {birthDateStr && <span>☀️ {birthDateStr} {birthTime && `às ${birthTime}`}</span>}
                {deathDateStr && <span>🕊️ {deathDateStr}</span>}
                {personData.birth_place && <span>📍 {personData.birth_place}</span>}
                {personData.phone && <span>📞 {personData.phone}</span>}
                {personData.email && <span>📧 {personData.email}</span>}
                {personData.blood_type && <span>🩸 {personData.blood_type}</span>}
                {personData.birth_date && <span>✨ {getZodiacSign(personData.birth_date)}</span>}
              </InfoText>
            </InfoSection>

            {isOwner && (
              <ActionsSection>
                <ActionButton onClick={() => onAddRelative(person.id, 'ancestor')}>
                  <Plus size={16} />
                  Ancestral
                </ActionButton>
                <ActionButton onClick={() => onAddRelative(person.id, 'descendant')}>
                  <Plus size={16} />
                  Descendente
                </ActionButton>
              </ActionsSection>
            )}
          </LeftPanel>

          <RightPanel>
            <SectionHeader>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3>Linha do Tempo</h3>
                  <p>Marcos e acontecimentos importantes</p>
                </div>
                {isOwner && (
                  <ActionButton onClick={openAddModal} style={{ padding: '8px 16px', fontSize: '0.8rem' }}>
                    <Plus size={14} />
                    Adicionar Marco
                  </ActionButton>
                )}
              </div>
            </SectionHeader>
            <LifeTimeline 
              milestones={isOwner ? milestones : milestones.filter(m => !m.isHidden)} 
              onEdit={openEditModal}
              onDelete={handleDeleteMilestone}
              onToggleHidden={handleToggleHidden}
              isOwner={isOwner}
            />
          </RightPanel>


          <AddMilestoneModal
            isOpen={isMilestoneModalOpen}
            onClose={() => setIsMilestoneModalOpen(false)}
            onAdd={handleAddMilestone}
            initialData={editingMilestone}
          />

          <EditProfileModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            person={personData}
            onSave={handleUpdateProfile}
            onDelete={handleDeleteProfile}
          />

        </Container>
      </Overlay>
    </AnimatePresence>
  );
};

export default ProfileOverlay;
