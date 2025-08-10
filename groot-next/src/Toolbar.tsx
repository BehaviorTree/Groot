import React, { useRef } from 'react';

type ToolbarProps = {
  onAddNode: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
};

export function Toolbar({ onAddNode, onExport, onImport }: ToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImport(file);
    }
  };

  return (
    <div style={{ padding: '10px', position: 'absolute', zIndex: 10 }}>
      <button onClick={onAddNode}>Add Node</button>
      <button onClick={onExport} style={{ marginLeft: '5px' }}>Export XML</button>
      <button onClick={handleImportClick} style={{ marginLeft: '5px' }}>Import XML</button>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ display: 'none' }}
        accept=".xml"
      />
    </div>
  );
}
