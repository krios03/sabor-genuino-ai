import React, { useState } from 'react';
import { useConfig } from '../../context/ConfigContext';
import type { RestaurantInfo, ThemeColors, ChatbotColors, ChatbotBranding } from '../../types';

const PersonalizationManagement: React.FC = () => {
  const { restaurantInfo, updateRestaurantInfo, themeColors, updateThemeColors, chatbotColors, updateChatbotColors, chatbotBranding, updateChatbotBranding } = useConfig();
  const [info, setInfo] = useState<RestaurantInfo>(restaurantInfo);
  const [colors, setColors] = useState<ThemeColors>(themeColors);
  const [botColors, setBotColors] = useState<ChatbotColors>(chatbotColors);
  const [branding, setBranding] = useState<ChatbotBranding>(chatbotBranding);

  const handleInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInfo(prev => ({ ...prev, [name]: value }));
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setInfo(prev => ({ ...prev, logo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setColors(prev => ({ ...prev, [name]: value }));
  }

  const handleBotColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setBotColors(prev => ({ ...prev, [name]: value }));
  }
  
  const handleSaveChanges = () => {
      updateRestaurantInfo(info);
      updateThemeColors(colors);
      updateChatbotColors(botColors);
      updateChatbotBranding(branding);
      alert("¡Cambios guardados con exito!");
  };

  const handleClearData = () => {
    const confirmation = window.confirm(
      "¡ADVERTENCIA!\n\n" +
      "Esta acción eliminará TODOS los datos de la aplicación guardados en este navegador, incluyendo pedidos, menú personalizado y configuraciones.\n\n" +
      "Esto es útil si la aplicación no funciona correctamente debido a datos corruptos o incompatibles con una nueva versión.\n\n" +
      "¿Estás seguro de que quieres continuar?"
    );

    if (confirmation) {
      localStorage.removeItem('sabor-genuino-orders');
      localStorage.removeItem('sabor-genuino-menu');
      localStorage.removeItem('sabor-genuino-config');
      alert("Datos eliminados. La aplicación se recargará.");
      window.location.reload();
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold font-display text-primary mb-6">Personalización</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Restaurant Info */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold mb-4">Información del Restaurante</h2>
          <div className="space-y-4">
            <InputField label="Nombre del Restaurante" name="name" value={info.name} onChange={handleInfoChange} />
            <InputField label="RTN" name="rtn" value={info.rtn} onChange={handleInfoChange} />
            <InputField label="Dirección" name="address" value={info.address} onChange={handleInfoChange} />
            <InputField label="Teléfono" name="phone" value={info.phone} onChange={handleInfoChange} />
            <InputField label="Correo Electrónico" name="email" value={info.email} onChange={handleInfoChange} />
            <div>
              <label className="font-bold text-text-main">Logo</label>
              <input type="file" accept="image/*" onChange={handleLogoChange} className="w-full mt-1 p-2 border rounded" />
              {info.logo && <img src={info.logo} alt="Logo Preview" className="mt-2 h-20 w-auto rounded bg-gray-100 p-1" />}
            </div>
          </div>
        </div>
        {/* Theme Colors */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold mb-4">Colores del Sistema</h2>
           <div className="grid grid-cols-2 gap-4">
               <ColorPicker label="Primario (Botones, Cabeceras)" name="primary" value={colors.primary} onChange={handleColorChange} />
               <ColorPicker label="Secundario (Resaltados, Énfasis)" name="secondary" value={colors.secondary} onChange={handleColorChange} />
               <ColorPicker label="Fondo" name="background" value={colors.background} onChange={handleColorChange} />
               <ColorPicker label="Texto Principal" name="textMain" value={colors.textMain} onChange={handleColorChange} />
               <ColorPicker label="Texto Secundario" name="textLight" value={colors.textLight} onChange={handleColorChange} />
               <ColorPicker label="Éxito" name="success" value={colors.success} onChange={handleColorChange} />
               <ColorPicker label="Peligro / Error" name="danger" value={colors.danger} onChange={handleColorChange} />
               <ColorPicker label="Información" name="info" value={colors.info} onChange={handleColorChange} />
           </div>
        </div>
        {/* Chatbot Colors */}
        <div className="bg-white p-6 rounded-lg shadow-md border-t-4" style={{ borderColor: botColors.headerBg }}>
          <h2 className="text-xl font-bold mb-2">🎨 Colores del Chatbot (Geni)</h2>
          <p className="text-text-light text-sm mb-4">Personalizá la apariencia del asistente virtual independientemente del tema del sistema.</p>
          <div className="grid grid-cols-2 gap-4">
              <ColorPickerAny label="Encabezado (fondo)" name="headerBg" value={botColors.headerBg} onChange={handleBotColorChange} />
              <ColorPickerAny label="Encabezado (texto)" name="headerText" value={botColors.headerText} onChange={handleBotColorChange} />
              <ColorPickerAny label="Burbuja Bot (fondo)" name="botBg" value={botColors.botBg} onChange={handleBotColorChange} />
              <ColorPickerAny label="Burbuja Bot (texto)" name="botText" value={botColors.botText} onChange={handleBotColorChange} />
              <ColorPickerAny label="Burbuja Usuario (fondo)" name="userBg" value={botColors.userBg} onChange={handleBotColorChange} />
              <ColorPickerAny label="Burbuja Usuario (texto)" name="userText" value={botColors.userText} onChange={handleBotColorChange} />
              <ColorPickerAny label="Área de mensajes" name="messageAreaBg" value={botColors.messageAreaBg} onChange={handleBotColorChange} />
              <ColorPickerAny label="Input / Pie" name="inputBg" value={botColors.inputBg} onChange={handleBotColorChange} />
              <ColorPickerAny label="Botón flotante" name="buttonBg" value={botColors.buttonBg} onChange={handleBotColorChange} />
          </div>
          {/* Preview */}
          <div className="mt-4 p-3 rounded-lg" style={{ background: botColors.messageAreaBg }}>
            <p className="text-xs font-bold mb-2" style={{ color: botColors.messageAreaBg === '#2B2B2B' ? '#fff' : '#000' }}>Vista previa:</p>
            <div className="flex items-start gap-2 mb-2">
              <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: botColors.botBg, color: botColors.botText }}>
                <span className="text-[10px]">G</span>
              </div>
              <div className="px-2 py-1 rounded-lg text-xs" style={{ background: botColors.botBg, color: botColors.botText }}>
                ¡Hola! Soy Geni 👋
              </div>
            </div>
            <div className="flex items-start gap-2 justify-end">
              <div className="px-2 py-1 rounded-lg text-xs" style={{ background: botColors.userBg, color: botColors.userText }}>
                Quiero un pollo entero
              </div>
              <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: botColors.userBg, color: botColors.userText }}>
                <span className="text-[10px]">Tú</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-8 bg-white p-6 rounded-lg shadow-md border-t-4 border-info">
        <h2 className="text-xl font-bold mb-4">Identidad del Chatbot</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Nombre del Asistente" name="name" value={branding.name} onChange={(e) => setBranding(prev => ({ ...prev, name: e.target.value }))} />
        </div>
      </div>
       <div className="mt-8 bg-white p-6 rounded-lg shadow-md border-t-4 border-danger">
        <h2 className="text-xl font-bold mb-2 text-danger">Mantenimiento del Sistema</h2>
        <p className="text-text-light mb-4 text-sm">
          Si la aplicación presenta errores inesperados, como pedidos que no cargan o ventanas que no responden (a menudo después de una actualización), limpiar los datos locales puede resolver el problema. Esta acción restablecerá la aplicación a su estado inicial.
        </p>
        <button 
          onClick={handleClearData} 
          className="w-full bg-danger text-white font-bold py-2 px-4 rounded hover:bg-red-700 transition-colors"
        >
          Limpiar Datos de la Aplicación y Recargar
        </button>
      </div>
      <button onClick={handleSaveChanges} className="mt-8 w-full bg-success text-white font-bold py-3 text-lg rounded hover:bg-green-700">
        Guardar Todos los Cambios
      </button>
    </div>
  );
};

const InputField: React.FC<{label: string, name: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void}> = ({ label, name, value, onChange }) => (
    <div>
        <label className="font-bold text-text-main">{label}</label>
        <input type="text" name={name} value={value} onChange={onChange} className="w-full mt-1 p-2 border rounded" />
    </div>
);

const ColorPicker: React.FC<{label: string, name: keyof ThemeColors, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void}> = ({ label, name, value, onChange }) => (
    <div className="flex flex-col">
        <label className="font-bold text-text-main text-sm">{label}</label>
        <div className="flex items-center gap-2 mt-1 border rounded p-1">
            <input type="color" name={name} value={value} onChange={onChange} className="h-8 w-8 rounded" />
            <input type="text" name={name} value={value} onChange={onChange} className="w-full p-1 border-l pl-2"/>
        </div>
    </div>
);

const ColorPickerAny: React.FC<{label: string, name: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void}> = ({ label, name, value, onChange }) => (
    <div className="flex flex-col">
        <label className="font-bold text-text-main text-sm">{label}</label>
        <div className="flex items-center gap-2 mt-1 border rounded p-1">
            <input type="color" name={name} value={value} onChange={onChange} className="h-8 w-8 rounded" />
            <input type="text" name={name} value={value} onChange={onChange} className="w-full p-1 border-l pl-2"/>
        </div>
    </div>
);

export default PersonalizationManagement;
