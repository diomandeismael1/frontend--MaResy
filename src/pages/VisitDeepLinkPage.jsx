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
  Mail,
  CheckCircle2,
  XCircle,
  Ban,
  BadgeCheck,
  MessageSquare,
  ExternalLink,
  MessageCircle,
  Building2,
  X,
  AlertCircle,
  Check,
} from 'lucide-react';
import api from '../services/api';
import {
  getPropertyCoverImage,
  formatPropertyPrice,
  getListingBadge,
} from '../utils/propertyHelpers';
import { buildWhatsAppUrl } from '../utils/whatsapp';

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

const REJECT_REASONS = [
  'Logement indisponible aux dates demandées',
  'Logement déjà loué ou réservé',
  'Créneau horaire non disponible',
  'Dossier ou critères non compatibles',
  'Autre motif',
];

const CANCEL_REASONS = [
  'Changement de programme',
  'J’ai trouvé un autre logement',
  'Indisponible à la date convenue',
  'Autre motif',
];

// Icône officielle WhatsApp en SVG
const WhatsAppIcon = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2zm.01 18.14c-1.49 0-2.94-.4-4.22-1.15l-.3-.18-3.13.82.84-3.05-.2-.32a8.158 8.158 0 01-1.25-4.37c0-4.5 3.66-8.16 8.17-8.16 2.18 0 4.24.85 5.78 2.39a8.13 8.13 0 012.39 5.78c0 4.51-3.67 8.17-8.08 8.17zm4.49-6.13c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.12.17 1.74 2.65 4.21 3.72.59.25 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.12-.22-.19-.47-.32z" />
  </svg>
);

function formatFrenchDate(dateStr) {
  if (!dateStr) return 'Date à définir';
  try {
    const parts = String(dateStr).split('T')[0].split('-');
    if (parts.length === 3) {
      const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      return d.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }
  } catch {
    // fallback
  }
  return dateStr;
}

export default function VisitDeepLinkPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth || {});

  const [visit, setVisit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [errorStatus, setErrorStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [toastMessage, setToastMessage] = useState(null);

  // Modales d'actions
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [hostNotesInput, setHostNotesInput] = useState('');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReasonInput, setRejectReasonInput] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReasonInput, setCancelReasonInput] = useState('');
  const [cancelError, setCancelError] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  };

  const loadVisit = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setErrorStatus(null);
    setErrorMessage('');
    try {
      const res = await api.get(`/visit-requests/${id}`);
      // Prise en charge robuste : res.data.visit OU res.data direct
      const visitData = res.data?.visit || res.data;
      setVisit(visitData);
    } catch (err) {
      const status = err.response?.status || 500;
      setErrorStatus(status);
      setErrorMessage(
        err.response?.data?.error ||
          err.response?.data?.message ||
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

  // Détection du rôle par rapport à la visite
  const isClient = Boolean(
    visit && user && String(visit.client_id || visit.user_id || '') === String(user.id)
  );
  const isOwner = Boolean(
    visit &&
      user &&
      (String(visit.property?.host_id || visit.rental_property?.host_id || '') === String(user.id) ||
        (!isClient && user.role !== 'client'))
  );

  // Propriété associée
  const property = visit?.property || visit?.rental_property;
  const isRental = Boolean(
    visit?.rental_property_id ||
      property?.is_rental ||
      property?.listing_type === 'monthly_rental'
  );
  const propertyUrl = property?.id
    ? (isRental ? `/rentals/${property.id}` : `/properties/${property.id}`)
    : null;

  const propertyCover = property ? getPropertyCoverImage(property) : null;
  const propertyPriceObj = property ? formatPropertyPrice(property) : null;
  const propertyPriceLabel = propertyPriceObj?.full || propertyPriceObj?.formattedAmount || 'Prix sur demande';
  const badgeConfig = property ? getListingBadge(property) : null;

  // Coordonnées du visiteur
  const visitorName =
    visit?.client_name ||
    (visit?.client?.first_name
      ? `${visit.client.first_name || ''} ${visit.client.last_name || ''}`.trim()
      : 'Client IMOYA');
  const visitorPhone = visit?.client_phone || visit?.client?.phone || '';
  const visitorEmail = visit?.client_email || visit?.client?.email || '';

  const visitorWhatsappUrl = visitorPhone
    ? buildWhatsAppUrl(
        visitorPhone,
        `Bonjour ${visitorName}, je fais suite à votre demande de visite pour le bien « ${property?.title || 'notre logement'} » sur IMOYA.`
      )
    : null;

  // Coordonnées de l'hôte (pour le client)
  const hostPhone =
    property?.host?.phone ||
    property?.host_phone ||
    property?.whatsapp_phone ||
    '';
  const hostWhatsappUrl = hostPhone
    ? buildWhatsAppUrl(
        hostPhone,
        `Bonjour, je fais suite à ma demande de visite pour le bien « ${property?.title || 'votre logement'} » sur IMOYA.`
      )
    : null;

  // Actions de statut
  const handleConfirmSubmit = async () => {
    if (!visit || updating) return;
    setUpdating(true);
    try {
      const res = await api.put(`/visit-requests/${visit.id}/status`, {
        status: 'confirmed',
        host_notes: hostNotesInput.trim() || undefined,
      });
      const updated = res.data?.visit || res.data;
      setVisit(updated);
      setConfirmModalOpen(false);
      setHostNotesInput('');
      showToast('La visite a été confirmée avec succès.');
    } catch (err) {
      alert(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Erreur lors de la confirmation de la visite.'
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleRejectSubmit = async () => {
    if (!visit || updating) return;
    const trimmedReason = rejectReasonInput.trim();
    if (!trimmedReason) {
      setRejectError('Veuillez renseigner ou sélectionner le motif du refus.');
      return;
    }
    setUpdating(true);
    setRejectError('');
    try {
      const res = await api.put(`/visit-requests/${visit.id}/status`, {
        status: 'rejected',
        reason: trimmedReason,
        host_notes: trimmedReason,
      });
      const updated = res.data?.visit || res.data;
      setVisit(updated);
      setRejectModalOpen(false);
      setRejectReasonInput('');
      showToast('La visite a été déclinée.');
    } catch (err) {
      setRejectError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Erreur lors du refus de la visite.'
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleCancelSubmit = async () => {
    if (!visit || updating) return;
    const trimmedReason = cancelReasonInput.trim();
    if (!trimmedReason) {
      setCancelError('Veuillez préciser la raison de votre annulation.');
      return;
    }
    setUpdating(true);
    setCancelError('');
    try {
      const res = await api.put(`/visit-requests/${visit.id}/cancel`, {
        reason: trimmedReason,
        cancellation_reason: trimmedReason,
      });
      const updated = res.data?.visit || res.data;
      setVisit(updated);
      setCancelModalOpen(false);
      setCancelReasonInput('');
      showToast('Votre demande de visite a bien été annulée.');
    } catch (err) {
      setCancelError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Erreur lors de l'annulation de la visite."
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleMarkCompleted = async () => {
    if (!visit || updating) return;
    if (!window.confirm('Confirmez-vous que la visite s’est bien déroulée ?')) return;
    setUpdating(true);
    try {
      const res = await api.put(`/visit-requests/${visit.id}/status`, {
        status: 'completed',
      });
      const updated = res.data?.visit || res.data;
      setVisit(updated);
      showToast('Visite marquée comme effectuée.');
    } catch (err) {
      alert(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Erreur lors de la mise à jour.'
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
            {errorMessage || "Cette demande de visite est introuvable ou vous n'avez pas l'autorisation d'y accéder."}
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={() => navigate(user?.role === 'client' ? '/my-visits' : '/visits')}
              className="px-5 py-2.5 rounded-2xl bg-[#123C32] text-[#E5C78B] font-bold text-xs cursor-pointer hover:bg-[#1d5749] transition"
            >
              Voir mes visites
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-2.5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer hover:bg-slate-200 transition"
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

        {/* Toast de feedback */}
        {toastMessage && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold rounded-2xl flex items-center gap-2.5 shadow-sm animate-in slide-in-from-top">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Barre de retour et Statut */}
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
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold border shadow-2xs ${badge.className}`}
          >
            <BadgeIcon className="w-4 h-4" />
            <span>{badge.label}</span>
          </span>
        </div>

        {/* ── CARTE DU BIEN CONCERNÉ ── */}
        {property && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col sm:flex-row items-stretch">
            <div className="relative sm:w-56 h-48 sm:h-auto bg-slate-100 shrink-0 overflow-hidden">
              <img
                src={propertyCover}
                alt={property.title || 'Logement'}
                className="w-full h-full object-cover"
              />
              {badgeConfig && (
                <div className="absolute top-3 left-3">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold text-white shadow-sm ${badgeConfig.bgClass}`}>
                    {badgeConfig.shortLabel || badgeConfig.label}
                  </span>
                </div>
              )}
            </div>

            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#123C32]">
                  {isRental ? 'Bail & Location Immobilière' : 'Résidence & Logement'}
                </span>
                <h2 className="text-base sm:text-lg font-black text-slate-900 mt-0.5 line-clamp-2">
                  {property.title || 'Bien immobilier IMOYA'}
                </h2>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#123C32] shrink-0" />
                  <span>
                    {[property.quarter, property.commune, property.city]
                      .filter(Boolean)
                      .join(', ') || 'Abidjan, Côte d’Ivoire'}
                  </span>
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap">
                <span className="text-sm font-extrabold text-[#123C32]">
                  {propertyPriceLabel}
                </span>

                {propertyUrl && (
                  <Link
                    to={propertyUrl}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123C32] hover:text-[#28665A] bg-[#F8F6F0] hover:bg-slate-100 px-3 py-1.5 rounded-xl border border-[#E7E8E3] transition"
                  >
                    <span>Consulter l'annonce</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── CARTE DÉTAILS DE LA VISITE ── */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#123C32]">
              Fiche de Rendez-vous
            </span>
            <h1 className="text-lg sm:text-xl font-black text-slate-900 mt-1">
              Détails de la demande de visite
            </h1>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Créneau demandé */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Date & Heure de la visite
              </p>
              <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#123C32] shrink-0" />
                <span className="capitalize">{formatFrenchDate(visit.visit_date)}</span>
              </p>
              <p className="text-xs text-slate-600 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#123C32] shrink-0" />
                <span>Créneau : <strong className="text-slate-800">{visit.visit_time || 'À convenir'}</strong></span>
              </p>
            </div>

            {/* Interlocuteur / Contact */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isOwner ? 'Coordonnées du visiteur' : 'Vos coordonnées'}
              </p>

              <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <User className="w-4 h-4 text-[#123C32] shrink-0" />
                <span>{visitorName}</span>
              </p>

              {visitorPhone && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={`tel:${visitorPhone}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-200/70 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-700" />
                    <span>{visitorPhone}</span>
                  </a>

                  {isOwner && visitorWhatsappUrl && (
                    <a
                      href={visitorWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold transition shadow-xs"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              )}

              {visitorEmail && (
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                  <span>{visitorEmail}</span>
                </p>
              )}
            </div>
          </div>

          {/* Contact de l'hôte si affiché pour le client */}
          {isClient && hostPhone && (
            <div className="p-4 rounded-2xl bg-[#123C32]/5 border border-[#123C32]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#123C32]">Contact du Propriétaire / Agence</p>
                <p className="text-xs text-slate-600 mt-0.5">Besoin d'ajuster l'horaire ou de demander l'adresse précise ?</p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`tel:${hostPhone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold transition"
                >
                  <Phone className="w-3.5 h-3.5 text-[#123C32]" />
                  <span>Appeler</span>
                </a>
                {hostWhatsappUrl && (
                  <a
                    href={hostWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold transition shadow-xs"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Message du visiteur */}
          {visit.message && (
            <div className="p-4 rounded-2xl bg-[#F8F6F0] border border-[#E5C78B]/50 space-y-1">
              <p className="text-xs font-bold text-[#123C32] flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-[#123C32]" />
                <span>Message du demandeur :</span>
              </p>
              <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                « {visit.message} »
              </p>
            </div>
          )}

          {/* Notes de l'hôte */}
          {visit.host_notes && (
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-slate-800 space-y-1">
              <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                <span>Consignes de l'hôte :</span>
              </p>
              <p className="text-xs sm:text-sm text-emerald-800 whitespace-pre-line leading-relaxed">
                {visit.host_notes}
              </p>
            </div>
          )}

          {/* Motif d'annulation ou de refus */}
          {visit.cancellation_reason && ['rejected', 'cancelled'].includes(visit.status) && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 space-y-1">
              <p className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                <span>Motif :</span>
              </p>
              <p className="text-xs sm:text-sm text-rose-700 leading-relaxed">
                {visit.cancellation_reason}
              </p>
            </div>
          )}

          {/* ── BARRE D'ACTIONS PROPRIÉTAIRE ── */}
          {isOwner && visit.status === 'pending' && (
            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={updating}
                onClick={() => setConfirmModalOpen(true)}
                className="px-5 py-2.5 rounded-2xl bg-[#123C32] hover:bg-[#1d5749] disabled:opacity-50 text-[#E5C78B] font-bold text-xs flex items-center gap-2 transition cursor-pointer shadow-sm"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmer la visite</span>
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={() => setRejectModalOpen(true)}
                className="px-5 py-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 font-bold text-xs flex items-center gap-2 transition cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                <span>Décliner la demande</span>
              </button>
            </div>
          )}

          {/* Actions hôte si visite confirmée */}
          {isOwner && visit.status === 'confirmed' && (
            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={updating}
                onClick={handleMarkCompleted}
                className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                <BadgeCheck className="w-4 h-4 text-blue-700" />
                <span>Marquer la visite comme effectuée</span>
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={() => setRejectModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Ban className="w-4 h-4 text-rose-600" />
                <span>Annuler le rendez-vous</span>
              </button>
            </div>
          )}

          {/* ── BARRE D'ACTIONS CLIENT ── */}
          {isClient && (visit.status === 'pending' || visit.status === 'confirmed') && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={updating}
                onClick={() => setCancelModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Ban className="w-4 h-4" />
                <span>Annuler ma demande de visite</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── MODALE CONFIRMATION HÔTE ── */}
      {confirmModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={() => setConfirmModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-base font-black text-slate-900">
                Confirmer ce rendez-vous de visite
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Le demandeur recevra une notification de confirmation ainsi qu'un rappel automatique WhatsApp le matin de la visite.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Instructions ou consignes d'accès (optionnel)
              </label>
              <textarea
                rows={3}
                value={hostNotesInput}
                onChange={(e) => setHostNotesInput(e.target.value)}
                placeholder="Ex : Rendez-vous devant la grille principale, demandez M. Konan..."
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#123C32] focus:ring-2 focus:ring-[#123C32]/10"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={updating}
                onClick={() => setConfirmModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={handleConfirmSubmit}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-[#123C32] hover:bg-[#1d5749] text-[#E5C78B] flex items-center gap-1.5 transition"
              >
                {updating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                <span>Confirmer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODALE REFUS HÔTE ── */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center">
                <XCircle className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-base font-black text-slate-900">
                Décliner la demande de visite
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Veuillez indiquer le motif du refus afin d'informer le demandeur par notification et WhatsApp.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Motifs fréquents :
              </label>
              <div className="flex flex-wrap gap-1.5">
                {REJECT_REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setRejectReasonInput(r);
                      setRejectError('');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                      rejectReasonInput === r
                        ? 'bg-[#123C32] text-white border-[#123C32]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Motif détaillé *
              </label>
              <textarea
                rows={3}
                value={rejectReasonInput}
                onChange={(e) => {
                  setRejectReasonInput(e.target.value);
                  setRejectError('');
                }}
                placeholder="Renseignez le motif du refus..."
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/10"
              />
              {rejectError && (
                <p className="text-[11px] font-bold text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{rejectError}</span>
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={updating}
                onClick={() => setRejectModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={handleRejectSubmit}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-1.5 transition"
              >
                {updating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                <span>Confirmer le refus</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODALE ANNULATION CLIENT ── */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center">
                <Ban className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={() => setCancelModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-base font-black text-slate-900">
                Annuler ma demande de visite
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Le propriétaire sera immédiatement notifié par WhatsApp et dans son espace.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Sélectionnez un motif :
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CANCEL_REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setCancelReasonInput(r);
                      setCancelError('');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                      cancelReasonInput === r
                        ? 'bg-[#123C32] text-white border-[#123C32]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Raison de l'annulation *
              </label>
              <textarea
                rows={3}
                value={cancelReasonInput}
                onChange={(e) => {
                  setCancelReasonInput(e.target.value);
                  setCancelError('');
                }}
                placeholder="Précisez la raison de votre annulation..."
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/10"
              />
              {cancelError && (
                <p className="text-[11px] font-bold text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{cancelError}</span>
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={updating}
                onClick={() => setCancelModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Retour
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={handleCancelSubmit}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-1.5 transition"
              >
                {updating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Ban className="w-3.5 h-3.5" />}
                <span>Confirmer l'annulation</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
