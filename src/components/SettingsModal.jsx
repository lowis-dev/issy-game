// src/components/SettingsModal.jsx
import React, { useState, useEffect } from 'react';
import './SettingsModal.css';

const SettingsModal = ({ isOpen, onClose }) => {
    const [isClosing, setIsClosing] = useState(false);
    const [settings, setSettings] = useState({
        softSounds: true,
        haptics: true,
    });

    useEffect(() => {
        if (isOpen) {
            setIsClosing(false);
        }
    }, [isOpen]);

    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => {
            onClose();
            setIsClosing(false);
        }, 300); // Match animation duration
    };

    const toggleSetting = (key) => {
        setSettings((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    if (!isOpen && !isClosing) return null;

    return (
        <div className={`settings-overlay ${isClosing ? 'closing' : ''}`} onClick={handleClose}>
            <div className={`settings-modal ${isClosing ? 'closing' : ''}`} onClick={(e) => e.stopPropagation()}>
                <div className="settings-header">
                    <h2>Settings</h2>
                    <button className="close-button" onClick={handleClose}>✕</button>
                </div>

                <div className="setting-row">
                    <span>Soft Sounds</span>
                    <div
                        className={`toggle-switch ${settings.softSounds ? 'active' : ''}`}
                        onClick={() => toggleSetting('softSounds')}
                    >
                        <div className="toggle-knob" />
                    </div>
                </div>

                <div className="setting-row">
                    <span>Haptics</span>
                    <div
                        className={`toggle-switch ${settings.haptics ? 'active' : ''}`}
                        onClick={() => toggleSetting('haptics')}
                    >
                        <div className="toggle-knob" />
                    </div>
                </div>

                <div className="credits">
                    Experience designed & developed by Louisse Bertillo.
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
