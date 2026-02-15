import React from 'react';
import styled from 'styled-components';
import { Handle, Position } from '@xyflow/react';

const NodeContainer = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: white;
  border: 2px solid var(--primary);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 8px rgba(68, 45, 28, 0.1);
  transition: transform 0.2s ease-in-out, border-color 0.2s;
  cursor: pointer;
  position: relative;
  overflow: hidden;

  &:hover {
    transform: scale(1.1);
    border-color: var(--secondary);
    
    div {
      background-color: var(--secondary) !important;
    }
  }
`;

const Name = styled.span`
  font-size: 0.5rem;
  font-weight: 700;
  color: var(--text-primary);
  text-align: center;
  padding: 0 4px;
  line-height: 1;
`;

const Dates = styled.span`
  font-size: 0.35rem;
  color: var(--secondary);
  margin-top: 1px;
`;

const CircleNode = ({ data }) => {
  return (
    <NodeContainer>
      <Handle type="target" position={Position.Top} id="top" style={{ background: 'var(--primary)' }} />
      <Handle type="source" position={Position.Top} id="top-source" style={{ background: 'var(--primary)', top: -10 }} /> {/* Allow source from top if needed */}
      
      <Name>{data.label}</Name>
      {data.dates && <Dates>{data.dates}</Dates>}
      
      <Handle type="source" position={Position.Bottom} id="bottom" style={{ background: 'var(--primary)' }} />
      <Handle type="target" position={Position.Bottom} id="bottom-target" style={{ background: 'var(--primary)', bottom: -10 }} />
      
      <Handle type="source" position={Position.Left} id="left" style={{ background: 'var(--primary)' }} />
      <Handle type="target" position={Position.Left} id="left-target" style={{ background: 'var(--primary)' }} />
      
      <Handle type="source" position={Position.Right} id="right" style={{ background: 'var(--primary)' }} />
      <Handle type="target" position={Position.Right} id="right-target" style={{ background: 'var(--primary)' }} />
    </NodeContainer>
  );
};

export default CircleNode;
