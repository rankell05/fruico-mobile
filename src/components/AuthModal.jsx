import React, { useState } from 'react';
import { X, Lock, Mail, User as UserIcon, LogIn, UserPlus, LogOut, ShieldCheck, AlertCircle } from 'lucide-react';
import { authAPI } from '../services/api';

export default function AuthModal({ isOpen, onClose, currentUser, onAuthSuccess, onLogout, onOpenAdmin, onNotify }) {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      if (isRegister) {
        if (!formData.name.trim()) {
          throw new Error('Veuillez saisir votre nom complet');
        }
        const data = await authAPI.register(formData.name, formData.email, formData.password);
        localStorage.setItem('fruico_jwt_token', data.token);
        localStorage.setItem('fruico_user', JSON.stringify(data.user));
        if (onNotify) onNotify(`🎉 Bienvenue ${data.user.name} ! Compte créé.`);
        if (onAuthSuccess) onAuthSuccess(data.user);
        onClose();
      } else {
        const data = await authAPI.login(formData.email, formData.password);
        localStorage.setItem('fruico_jwt_token', data.token);
        localStorage.setItem('fruico_user', JSON.stringify(data.user));
        if (onNotify) onNotify(`👋 Heureux de vous revoir, ${data.user.name} !`);
        if (onAuthSuccess) onAuthSuccess(data.user);
        onClose();
      }
    } catch (err) {
      if (err.status === 429) {
        setErrorMsg('⏱️ Limite de requêtes dépassée (Rate Limiting). Réessayez dans 15 minutes.');
      } else {
        setErrorMsg(err.message || 'Une erreur est survenue lors de l\'authentification.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogoutClick = () => {
    authAPI.logout();
    if (onLogout) onLogout();
    if (onNotify) onNotify('Déconnexion réussie.');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 9999 }}>
      <div
        className="favorites-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '440px', padding: '0', overflow: 'hidden' }}
      >
        {/* Modal Header */}
        <div className="favorites-header" style={{ padding: '1.25rem 1.5rem' }}>
          <div className="favorites-title-box">
            <ShieldCheck size={24} className="text-royal" />
            <h2 className="favorites-title">
              {currentUser ? 'Mon Espace Client' : isRegister ? 'Créer un Compte' : 'Connexion Client'}
            </h2>
          </div>
          <button onClick={onClose} className="modal-close-btn" aria-label="Fermer">
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '1.5rem' }}>
          {currentUser ? (
            /* Logged In View */
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #1e40af, #3b82f6)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1rem auto',
                  fontSize: '1.75rem',
                  fontWeight: 'bold'
                }}
              >
                {currentUser.name ? currentUser.name[0].toUpperCase() : 'U'}
              </div>
              <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.25rem' }}>{currentUser.name}</h3>
              <p style={{ margin: '0 0 1rem 0', color: '#64748b', fontSize: '0.9rem' }}>{currentUser.email}</p>

              <div
                style={{
                  background: '#f1f5f9',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  marginBottom: '1.5rem',
                  fontSize: '0.85rem',
                  color: '#334155',
                  textAlign: 'left'
                }}
              >
                <div><strong>Rôle :</strong> {currentUser.role || 'customer'}</div>
                <div><strong>Session :</strong> Authentifié via JWT (Bearer)</div>
                <div><strong>API Backend :</strong> REST API Node.js / Express</div>
              </div>

              {currentUser.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenAdmin) onOpenAdmin();
                  }}
                  className="btn-primary"
                  style={{
                    width: '100%',
                    background: 'linear-gradient(135deg, #091540 0%, #1b2cc1 100%)',
                    justifyContent: 'center',
                    padding: '0.75rem',
                    marginBottom: '0.75rem',
                    boxShadow: '0 4px 12px rgba(9, 21, 64, 0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontWeight: 700
                  }}
                >
                  <ShieldCheck size={18} color="#abd2fa" />
                  <span>Accéder au Tableau de Bord Admin</span>
                </button>
              )}

              <button
                onClick={handleLogoutClick}
                className="btn-primary"
                style={{
                  width: '100%',
                  background: '#ef4444',
                  justifyContent: 'center',
                  padding: '0.75rem'
                }}
              >
                <LogOut size={16} />
                <span>Se Déconnecter</span>
              </button>
            </div>
          ) : (
            /* Auth Form (Login / Register) */
            <form onSubmit={handleSubmit}>
              {/* Tab Selector */}
              <div
                style={{
                  display: 'flex',
                  background: '#e2e8f0',
                  borderRadius: '8px',
                  padding: '4px',
                  marginBottom: '1.25rem'
                }}
              >
                <button
                  type="button"
                  onClick={() => { setIsRegister(false); setErrorMsg(''); }}
                  style={{
                    flex: 1,
                    padding: '8px',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: !isRegister ? 'white' : 'transparent',
                    color: !isRegister ? '#0f172a' : '#64748b',
                    boxShadow: !isRegister ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                  }}
                >
                  Se Connecter
                </button>
                <button
                  type="button"
                  onClick={() => { setIsRegister(true); setErrorMsg(''); }}
                  style={{
                    flex: 1,
                    padding: '8px',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: isRegister ? 'white' : 'transparent',
                    color: isRegister ? '#0f172a' : '#64748b',
                    boxShadow: isRegister ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                  }}
                >
                  Créer un Compte
                </button>
              </div>

              {errorMsg && (
                <div
                  style={{
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    color: '#b91c1c',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '6px',
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.85rem'
                  }}
                >
                  <AlertCircle size={16} />
                  <span>{errorMsg}</span>
                </div>
              )}

              {isRegister && (
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                    Nom & Prénom
                  </label>
                  <div style={{ position: 'relative' }}>
                    <UserIcon size={16} style={{ position: 'absolute', left: '10px', top: '12px', color: '#94a3b8' }} />
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="Ex: Ranyme Kellakh"
                      value={formData.name}
                      onChange={handleChange}
                      style={{
                        width: '100%',
                        padding: '9px 12px 9px 34px',
                        border: '1px solid #cbd5e1',
                        borderRadius: '6px',
                        fontSize: '0.9rem'
                      }}
                    />
                  </div>
                </div>
              )}

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Adresse Email
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '10px', top: '12px', color: '#94a3b8' }} />
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="ex: client@fruico.dz"
                    value={formData.email}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '9px 12px 9px 34px',
                      border: '1px solid #cbd5e1',
                      borderRadius: '6px',
                      fontSize: '0.9rem'
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Mot de Passe
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{ position: 'absolute', left: '10px', top: '12px', color: '#94a3b8' }} />
                  <input
                    type="password"
                    name="password"
                    required
                    placeholder="Min. 6 caractères"
                    value={formData.password}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '9px 12px 9px 34px',
                      border: '1px solid #cbd5e1',
                      borderRadius: '6px',
                      fontSize: '0.9rem'
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  padding: '0.75rem',
                  fontSize: '0.95rem'
                }}
              >
                {loading ? (
                  <span>Chargement...</span>
                ) : isRegister ? (
                  <>
                    <UserPlus size={16} />
                    <span>Créer mon Compte</span>
                  </>
                ) : (
                  <>
                    <LogIn size={16} />
                    <span>Se Connecter</span>
                  </>
                )}
              </button>

              <p style={{ margin: '1rem 0 0 0', fontSize: '0.8rem', color: '#64748b', textAlign: 'center' }}>
                Protégé par JWT & Rate Limiting (5 tentatives / 15 min)
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
