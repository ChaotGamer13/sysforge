import { useState } from 'react';
import type { DragEvent, ReactNode } from 'react';

interface FileDropZoneProps {
  onFileDrop: (file: File) => void;
  className?: string;
  children: ReactNode;
}

export function FileDropZone({ onFileDrop, className = '', children }: FileDropZoneProps) {
  const [dragActive, setDragActive] = useState(false);

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!dragActive) setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    const file = event.dataTransfer.files[0];
    if (file) onFileDrop(file);
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`sf-input-zone transition-colors ${
        dragActive ? 'border-[var(--sf-accent)] bg-[var(--sf-accent-soft)]' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
