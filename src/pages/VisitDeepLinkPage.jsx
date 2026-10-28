// src/pages/VisitDeepLinkPage.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  ShieldAlert,
  Loader2,
  User,
  Phone,
  CheckCircle2,
  XCircle,
  Ban,
  BadgeCheck,
  MessageSquare,
} from 'lucide-react';
import api from '../services/api';

const STATUS_BADGES = {
  pending: {
    label: 'En attente de confirmation',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: Clock,
  },
  confirmed: {
    label: 'Visite confirmée',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: CheckCircle2,
  },
  rejected: {
    label: 'Visite déclinée',
    className: 'bg-rose-50 text-rose-800 border-rose-200',
    icon: XCircle,
  },
  cancelled: {
    label: 'Visite annulée',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: Ban,
  },
  completed: {
    label: 'Visite effectuée',
    className: 'bg-blue-50 text-blue-800 border-blue-200',
    icon: BadgeCheck,
  },
};

export default function VisitDeepLinkPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth || {});

  const [visit, setVisit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [errorStatus, setErrorStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const loadVisit = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setErrorStatus(null);
    setErrorMessage('');
    try {
      const res = await api.get(`/visit-requests/${id}`);
      setVisit(res.data);
    } catch (err) {
      const status = err.response?.status || 500;
      setErrorStatus(status);
      setErrorMessage(
        err.response?.data?.error ||
          (status === 403
            ? "Vous n'êtes pas autorisé à accéder à cette demande de visite."
            : status === 404
            ? "Cette demande de visite est introuvable ou a été supprimée."
            : 'Impossible de charger cette demande de visite.')
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadVisit();
  }, [loadVisit]);

  const isClient = visit && user && String(visit.user_id) === String(user.id);
  const isOwner = visit && user && !isClient;

  const handleStatusChange = async (newStatus) => {
    if (!visit || updating) return;
    setUpdating(true);
    try {
      const res = await api.put(`/visit-requests/${visit.id}/status`, {
        status: newStatus,
      });
      setVisit(res.data);
    } catch (err) {
      alert(
        err.response?.data?.error ||
          'Erreur lors de la mise à jour du statut de la visite.'
      );
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F6F0] px-4">
        <Loader2 className="w-10 h-10 text-[#123C32] animate-spin" />
        <p className="mt-3 text-sm text-slate-600 font-semibold">
          Chargement de la demande de visite…
        </p>
      </div>
    );
  }

  if (errorStatus || !visit) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F6F0] px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-lg text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-black text-slate-900">
            {errorStatus === 403 ? 'Accès non autorisé' : 'Visite introuvable'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {errorMessage}
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={() => navigate(user?.role === 'client' ? '/my-visits' : '/visits')}
              className="px-5 py-2.5 rounded-2xl bg-[#123C32] text-[#E5C78B] font-bold text-xs cursor-pointer"
            >
              Voir mes visites
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-2.5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer"
            >
              Retour à l'accueil
            </button>
          </div>
        </div>
      </div>
    );
  }

  const badge = STATUS_BADGES[visit.status] || STATUS_BADGES.pending;
  const BadgeIcon = badge.icon;

  return (
    <div className="min-h-screen bg-[#F8F6F0] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <button
            type="button"
            onClick={() => navigate(isClient ? '/my-visits' : '/visits')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#123C32] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              {isClient
                ? 'Toutes mes demandes de visite'
                : 'Gestion des visites reçues'}
            </span>
          </button>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badge.className}`}
          >
            <BadgeIcon className="w-3.5 h-3.5" />
            <span>{badge.label}</span>
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#123C32]">
              Rendez-vous de visite immobilière
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              {visit.property?.title || 'Bien immobilier IMOYA'}
            </h1>
            {visit.property && (
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                <MapPin className="w-3.5 h-3.5 text-[#123C32]" />
                <span>
                  {visit.property.commune || visit.property.city || 'Abidjan'}
                </span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Créneau demandé
              </p>
              <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#123C32]" />
                <span>{visit.visit_date || 'Date à définir'}</span>
              </p>
              <p className="text-xs text-slate-600 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#123C32]" />
                <span>Heure : {visit.visit_time || 'À convenir'}</span>
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {isOwner ? 'Visiteur / Candidat' : 'Vos coordonnées'}
              </p>
              <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <User className="w-4 h-4 text-[#123C32]" />
                <span>{visit.client_name || 'Client IMOYA'}</span>
              </p>
              {visit.client_phone && (
                <p className="text-xs text-slate-600 flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  <a
                    href={`tel:${visit.client_phone}`}
                    className="font-semibold hover:underline"
                  >
                    {visit.client_phone}
                  </a>
                </p>
              )}
            </div>
          </div>

          {visit.message && (
            <div className="p-4 rounded-2xl bg-[#F8F6F0] border border-[#E5C78B]/50 space-y-1">
              <p className="text-xs font-bold text-[#123C32] flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Message joint à la demande :</span>
              </p>
              <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line">
                « {visit.message} »
              </p>
            </div>
          )}

          {/* Actions Propriétaire / Agence */}
          {isOwner && visit.status === 'pending' && (
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={updating}
                onClick={() => handleStatusChange('confirmed')}
                className="px-5 py-2.5 rounded-2xl bg-[#123C32] hover:bg-[#1d5749] disabled:opacity-50 text-[#E5C78B] font-bold text-xs flex items-center gap-2 transition cursor-pointer shadow-sm"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmer la visite</span>
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={() => handleStatusChange('rejected')}
                className="px-5 py-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 font-bold text-xs flex items-center gap-2 transition cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                <span>Décliner</span>
              </button>
            </div>
          )}

          {/* Action Client */}
          {isClient &&
            (visit.status === 'pending' || visit.status === 'confirmed') && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => handleStatusChange('cancelled')}
                  className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition cursor-pointer"
                >
                  Annuler ma demande de visite
                </button>
              </div>
            )}

          {visit.property?.id && (
            <div className="pt-2">
              <Link
                to={`/properties/${visit.property.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123C32] hover:underline"
              >
                <span>Voir la fiche complète du bien</span>
                <span>→</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

