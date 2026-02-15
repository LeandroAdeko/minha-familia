import React, { useCallback, useState, useEffect } from 'react';
import {
  ReactFlow,
  useNodesState,
  useEdgesState,
  addEdge,
  Background,
  Controls,
  MiniMap,
} from '@xyflow/react';
import dagre from 'dagre';
import '@xyflow/react/dist/style.css';
import CircleNode from './CircleNode';
import ProfileOverlay from '../profile/ProfileOverlay';
import AddRelativeModal from './AddRelativeModal';
import { useToast } from '../../contexts/ToastContext';
import MissingProfileBanner from '../profile/MissingProfileBanner';

const nodeTypes = {
  circle: CircleNode,
};

const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

const nodeWidth = 50;
const nodeHeight = 50;

// Utility function to get only first and last name
const getShortName = (fullName) => {
  if (!fullName) return '';
  const nameParts = fullName.trim().split(/\s+/);
  if (nameParts.length <= 1) return fullName;
  if (nameParts.length === 2) return fullName;
  return `${nameParts[0]} ${nameParts[nameParts.length - 1]}`;
};

const getLayoutedElements = (nodes, edges, direction = 'TB') => {
  const isHorizontal = direction === 'LR';
  dagreGraph.setGraph({ rankdir: direction, nodesep: 80, ranksep: 120 });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    // Check if it's a partner edge based on custom data or type
    // We need to pass this info to the edge first
    if (edge.data?.isPartner) {
       dagreGraph.setEdge(edge.source, edge.target, { minlen: 0, weight: 10 });
    } else {
       dagreGraph.setEdge(edge.source, edge.target);
    }
  });

  dagre.layout(dagreGraph);

  // 1. First pass: Convert basic positions
  let newNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      targetPosition: isHorizontal ? 'left' : 'top',
      sourcePosition: isHorizontal ? 'right' : 'bottom',
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });

  // 2. Second pass: Adjust partners to be strictly side-by-side and fix handles
  const processedEdges = edges.map(edge => {
    if (!edge.data?.isPartner) return edge;

    const sourceNode = newNodes.find(n => n.id === edge.source);
    const targetNode = newNodes.find(n => n.id === edge.target);

    if (sourceNode && targetNode) {
      // Force same Y (use the average or the topmost)
      const avgY = (sourceNode.position.y + targetNode.position.y) / 2;
      // To strictly align, update both. Careful not to break other connections excessively, 
      // but for partners visual alignment is key.
      sourceNode.position.y = avgY;
      targetNode.position.y = avgY;

      // Determine Handles based on X position
      // If source is Left of target
      if (sourceNode.position.x < targetNode.position.x) {
        return {
          ...edge,
          sourceHandle: 'right',
          targetHandle: 'left-target'
        };
      } else {
        // Source is Right of target
        return {
          ...edge,
          sourceHandle: 'left',
          targetHandle: 'right-target'
        };
      }
    }
    return edge;
  });

  return { nodes: newNodes, edges: processedEdges };
};


const GenealogyTree = ({ user, onProfileCreated }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showError, showSuccess } = useToast();
  
  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addModalConfig, setAddModalConfig] = useState({ target: null, type: 'ancestor' });

  const loadTree = useCallback(async () => {
    if (!user?.current_tree_id) return;

    try {
      setLoading(prev => prev); // Don't trigger full loading spinner on background refreshes if already loaded
      
      const { getTreeDataLite } = await import('../../firebase/db');
      const { people, relationships } = await getTreeDataLite(user.current_tree_id);

      const mappedNodes = people.map(p => ({
        id: p.id,
        type: 'circle',
        data: {
          label: getShortName(p.name),
          bio: p.bio,
          image: p.profile_image_url || 'https://images.unsplash.com/photo-153571501ddb9644444?q=80&w=400&auto=format&fit=crop',
          birthDate: p.birth_date || 'Não informado',
          milestones: [], // Optimized: Milestones loaded on click
          ...p
        },
        position: { x: 0, y: 0 }
      }));

      const mappedEdges = relationships.map(r => {
        const isPartner = ['MARRIED', 'FIANCE', 'DATING'].includes(r.type);
        
        if (isPartner) {
          return {
            id: r.id,
            source: r.person1_id,
            target: r.person2_id,
            type: 'straight', 
            // Handles will be set in getLayoutedElements
            data: { isPartner: true }, 
            style: { stroke: '#f0509aff', strokeWidth: 1, strokeDasharray: '5,5' },
            animated: false,
          };
        }

        return {
          id: r.id,
          source: r.parent_id,
          target: r.child_id,
          sourceHandle: 'bottom',
          targetHandle: 'top',
          type: 'smoothstep'
        };
      });

      const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
        mappedNodes,
        mappedEdges
      );

      setNodes(layoutedNodes);
      setEdges(layoutedEdges);
    } catch (error) {
      console.error("Error loading tree:", error);
    } finally {
      if (loading) setLoading(false);
    }
  }, [user?.current_tree_id, setNodes, setEdges]);

  useEffect(() => {
    loadTree();

    const intervalId = setInterval(() => {
      // console.log("↻ Autorefreshing tree...");
      loadTree();
    }, 60000); // 1 minute

    return () => clearInterval(intervalId);
  }, [loadTree]);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback(async (event, node) => {
    // 1. Show immediate data
    setSelectedPerson(node.data);

    // 2. Fetch full details (fresh data + milestones)
    try {
      const { getPersonDetails } = await import('../../firebase/db');
      const fullDetails = await getPersonDetails(node.id);
      
      // Update the selected person view with fresh data
      setSelectedPerson(prev => ({ ...prev, ...fullDetails }));
      
    } catch (error) {
      console.error("Failed to refresh person details:", error);
    }
  }, [setNodes]);

  const triggerAddRelative = (personId, type) => {
    setAddModalConfig({ targetId: personId, type });
    setIsAddModalOpen(true);
    setSelectedPerson(null);
  };

  const handleCreateRelative = async (data) => {
    const { addPerson, addRelationship, addPartner } = await import('../../firebase/db');
    
    try {
      // 1. Create the new person
      const newPerson = await addPerson({
        name: data.name,
        bio: "Membro da família",
        profile_image_url: "",
        invite_email: data.method === 'invite' ? data.email : null,
        invite_status: data.method === 'invite' ? 'PENDING' : 'MANUAL'
      }, user.current_tree_id, user.uid);

      // 2. Create relationship
      if (data.relationType === 'ancestor') {
        // New person is parent of target
        await addRelationship(newPerson.id, data.targetPersonId, user.current_tree_id, user.uid);
      } else if (data.relationType === 'descendant') {
        // New person is child of target
        await addRelationship(data.targetPersonId, newPerson.id, user.current_tree_id, user.uid);
      } else if (data.relationType === 'partner') {
        // Partner relationship
        await addPartner(data.targetPersonId, newPerson.id, user.current_tree_id, user.uid, data.partnerType);
      }

      // 3. Refresh tree
      await loadTree();
      showSuccess(`${data.name} foi adicionado à árvore genealógica!`);
    } catch (error) {
      console.error("Failed to add relative:", error);
      showError('Não foi possível adicionar o familiar. Tente novamente.');
    }
  };

  if (loading) {
    return (
      <div style={{ width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--app-bg)' }}>
        <p style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Cultivando raízes...</p>
      </div>
    );
  }

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>

      {!user.root_person_id && (
        <MissingProfileBanner 
          user={user} 
          onProfileCreated={(u) => {
            onProfileCreated(u);
            loadTree(); // Refresh to show the new node
          }} 
        />
      )}

      {selectedPerson && (
        <ProfileOverlay 
          person={selectedPerson} 
          onClose={() => setSelectedPerson(null)} 
          onAddRelative={triggerAddRelative}
          onMilestoneChange={loadTree}
          currentUser={user}
        />
      )}

      <AddRelativeModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        targetPerson={{ id: addModalConfig.targetId }}
        type={addModalConfig.type}
        onAdd={handleCreateRelative}
      />
    </div>
  );
};

export default GenealogyTree;
