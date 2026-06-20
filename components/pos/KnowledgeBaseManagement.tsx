

import React, { useState, useRef } from 'react';
import { useConfig } from '../../context/ConfigContext';
import { processFileForKnowledge } from '../../services/deepseekService';

const KnowledgeBaseManagement: React.FC = () => {
  const { knowledgeBase, updateKnowledgeBase } = useConfig();
  const [text, setText] = useState(knowledgeBase);
  const [saved, setSaved] = useState(false);
  
  // State for file handling
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    updateKnowledgeBase(text);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleFileSelected = async (file: File) => {
    if (!file) return;

    setError('');
    setIsProcessing(true);
    try {
      const extractedKnowledge = await processFileForKnowledge(file);
      setText(prev => `${prev}\n\n--- Conocimiento extraído de ${file.name} ---\n${extractedKnowledge}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al procesar el archivo.');
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    handleFileSelected(file as File);
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); }; // Necessary to allow drop
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFileSelected(file);
  };

  return (
    <div>
      <h1 className="text-3xl font-bold font-display text-primary mb-6">Base de Conocimiento del Asistente</h1>
      <div className="max-w-4xl bg-white p-6  shadow-md">
        <p className="text-text-light mb-2">
          Proporcione aquí toda la información que el chatbot debe conocer sobre el restaurante.
          Puede escribir directamente, o arrastrar archivos de imagen o texto para que la IA los analice y extraiga la información relevante.
        </p>

        <div
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`my-4 border-2 border-dashed  p-6 text-center cursor-pointer transition-colors ${
            isDragging ? 'border-secondary bg-amber-50' : 'border-gray-300 hover:border-primary'
          }`}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/jpeg,image/png,image/webp,text/plain" 
          />
          <p className="text-text-light">
            {isProcessing 
              ? "Analizando archivo, por favor espere..." 
              : "Arrastra un archivo aquí o haz clic para seleccionar (imágenes o .txt)"}
          </p>
        </div>
        
        {error && <p className="text-center mb-2 text-sm text-danger">{error}</p>}
        
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full p-3 border  h-96 font-mono text-sm bg-slate-50"
          placeholder="Escriba aquí la información del restaurante..."
        />
        <button
          onClick={handleSave}
          disabled={isProcessing}
          className="mt-4 w-full bg-primary text-white font-bold py-2  hover:bg-slate-700 transition-colors disabled:bg-gray-400"
        >
          Guardar Conocimiento
        </button>
        {saved && <p className="text-center mt-2 text-success font-semibold">¡Información guardada con éxito!</p>}
      </div>
    </div>
  );
};

export default KnowledgeBaseManagement;
