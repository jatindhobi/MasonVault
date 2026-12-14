import React, { useState } from 'react';
import { Button } from './Button.jsx';
import { Input } from './Input.jsx';
import { Modal } from './Modal.jsx';
import { authApi } from '../utils/authApi.js';

/**
 * Shared Sign In / Registration modal wired to MasonVault Auth API.
 */
export function AuthModal({ isOpen, onClose, onAuthSuccess, initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [lodgeNumber, setLodgeNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const resetForm = () => {
    setError('');
    setPassword('');
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    resetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response =
        mode === 'login'
          ? await authApi.login({ email, password })
          : await authApi.register({ name, email, password, lodgeNumber });

      if (onAuthSuccess && response?.data) {
        onAuthSuccess(response.data);
      }
      resetForm();
      onClose?.();
    } catch (err) {
      setError(err.message || 'Unable to authenticate. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      title={mode === 'login' ? 'Member Sign In' : 'Create Member Account'}
      subtitle={
        mode === 'login'
          ? 'Access your lodge orders and verified registry.'
          : 'Register your credentials with MasonVault.'
      }
    >
      <div className="mb-5 flex rounded-lg bg-cream-100 p-1">
        <button
          type="button"
          onClick={() => switchMode('login')}
          className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors ${
            mode === 'login'
              ? 'bg-white text-navy shadow-sm'
              : 'text-navy/60 hover:text-navy'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => switchMode('register')}
          className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors ${
            mode === 'register'
              ? 'bg-white text-navy shadow-sm'
              : 'text-navy/60 hover:text-navy'
          }`}
        >
          Register
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
        >
          {error}
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        {mode === 'register' && (
          <Input
            label="Full Name"
            required
            placeholder="Aarav Mehta"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        )}

        <Input
          label="Email Address"
          type="email"
          required
          placeholder="member@lodge.in"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {mode === 'register' && (
          <Input
            label="Lodge Number"
            required
            placeholder="e.g., Lodge #42"
            value={lodgeNumber}
            onChange={(e) => setLodgeNumber(e.target.value)}
          />
        )}

        <Input
          label="Password"
          type="password"
          required
          placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
