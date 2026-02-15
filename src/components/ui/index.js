import styled from 'styled-components';

export const Label = styled.label`
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export const Input = styled.input`
  width: 100%;
  box-sizing: border-box;
  background: var(--input-bg);
  border: 1px solid var(--app-surface);
  border-radius: 12px;
  padding: 0.8rem 1rem;
  color: var(--text-primary);
  font-size: 1rem;
  transition: all 0.3s ease;
  outline: none;

  &:focus {
    border-color: var(--primary);
    background: rgba(255, 255, 255, 0.5);
  }

  &::placeholder {
    color: var(--secondary);
    opacity: 0.6;
  }
`;

export const TextArea = styled.textarea`
  width: 100%;
  box-sizing: border-box;
  background: var(--input-bg);
  border: 1px solid var(--app-surface);
  border-radius: 12px;
  padding: 0.8rem 1rem;
  color: var(--text-primary);
  font-size: 1rem;
  min-height: 100px;
  resize: vertical;
  transition: all 0.3s ease;
  outline: none;

  &:focus {
    border-color: var(--primary);
    background: rgba(255, 255, 255, 0.5);
  }

  &::placeholder {
    color: var(--secondary);
    opacity: 0.6;
  }
`;

export const Button = styled.button`
  width: 100%;
  box-sizing: border-box;
  padding: 1rem;
  border-radius: 12px;
  border: none;
  font-size: 1.1rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
  
  background: ${props => props.variant === 'error' ? 'var(--error)' : 'var(--primary)'};
  color: white;

  &:hover {
    transform: translateY(-2px);
    filter: brightness(1.1);
  }

  &:active {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

export const Card = styled.div`
  background: white;
  border-radius: 24px;
  border: 1px solid var(--app-surface);
  box-shadow: 0 10px 25px rgba(68, 45, 28, 0.05);
  padding: 2rem;
`;
