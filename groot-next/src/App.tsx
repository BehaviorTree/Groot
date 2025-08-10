import { useState, useCallback } from 'react';
import { ReactFlow, applyNodeChanges, applyEdgeChanges, addEdge, Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { XMLBuilder, XMLParser } from 'fast-xml-parser';

import { Toolbar } from './Toolbar';

let id = 0;
const getId = () => `node_${id++}`;

export default function App() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState([]);

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [setNodes]
  );
  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [setEdges]
  );
  const onConnect = useCallback(
    (connection) => setEdges((eds) => addEdge(connection, eds)),
    [setEdges]
  );

  const handleAddNode = useCallback(() => {
    const newNode = {
      id: getId(),
      data: { label: 'New Node' },
      position: {
        x: Math.random() * window.innerWidth * 0.5,
        y: Math.random() * window.innerHeight * 0.5,
      },
    };
    setNodes((nds) => nds.concat(newNode));
  }, [setNodes]);

  const handleExport = useCallback(() => {
    // This is a very simplified export that only considers the node labels
    // and doesn't represent the tree structure correctly.
    // A real implementation would need to traverse the tree from a root node.
    const behaviorTree = {
      Sequence: nodes.map(node => ({ Action: { ':@': { '@_ID': node.data.label } } }))
    };

    const treeNodesModel = {
      Action: nodes.map(node => ({ ':@': { '@_ID': node.data.label } }))
    };

    const builder = new XMLBuilder({ format: true, ignoreAttributes: false, attributeNamePrefix: '@_' });
    const xmlContent = builder.build({
      root: {
        BehaviorTree: {
          ':@': { '@_ID': 'MainTree' },
          ...behaviorTree
        },
        TreeNodesModel: treeNodesModel
      }
    });

    const blob = new Blob([xmlContent], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tree.xml';
    a.click();
    URL.revokeObjectURL(url);
  }, [nodes, edges]);

  const handleImport = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const xmlContent = e.target?.result;
      if (typeof xmlContent === 'string') {
        const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' });
        const jsonObj = parser.parse(xmlContent);

        const treeNodes = jsonObj.root?.TreeNodesModel?.Action;
        if (treeNodes && Array.isArray(treeNodes)) {
          const newNodes = treeNodes.map((node, index) => ({
            id: getId(),
            data: { label: node['@_ID'] },
            position: { x: 100, y: index * 100 },
          }));
          setNodes(newNodes);
          setEdges([]); // Clear existing edges
        }
      }
    };
    reader.readAsText(file);
  }, [setNodes, setEdges]);

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
      />
      <Toolbar onAddNode={handleAddNode} onExport={handleExport} onImport={handleImport} />
    </div>
  );
}
