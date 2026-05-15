// src/components/register/RegisterClient.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser } from '../../features/auth/authSlice';

export default function RegisterClient() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ first_name:'', last_name:'', email:'', password:'' });

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(registerUser({ ...form, role: 'client' }));
    if (registerUser.fulfilled.match(res)) navigate('/');
  };

  return (
    <div className="min-h-screen bg-sand-50 flex items-center justify-center px-4">
      <div className="card w-full max-w-md p-8 animate-fade-up">
        <Link to="/register" className="text-ink-400 hover:text-ink-600 text-sm flex items-center gap-1 mb-6">
          ← Retour
        </Link>

        <h1 className="font-display text-2xl font-semibold text-ink-900 mb-1">Créer un compte voyageur</h1>
        <p className="text-ink-400 text-sm mb-6">Rapide et gratuit</p>

        {error && <p className="text-brand-500 text-sm bg-brand-50 p-3 rounded-xl mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <input className="input" placeholder="Prénom" required value={form.first_name} onChange={set('first_name')} />
            <input className="input" placeholder="Nom"    required value={form.last_name}  onChange={set('last_name')} />
          </div>
          <input className="input" type="email"    placeholder="Email"         required value={form.email}    onChange={set('email')} />
          <input className="input" type="password" placeholder="Mot de passe"  required value={form.password} onChange={set('password')} />
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? 'Création…' : 'Créer mon compte'}
          </button>
        </form>

        <p className="text-center text-sm text-ink-400 mt-5">
          Déjà un compte ? <Link to="/login" className="text-brand-500 hover:underline">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}