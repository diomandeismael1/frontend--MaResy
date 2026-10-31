// src/pages/HostPublicProfilePage.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ChevronLeft,
  Building2,
  CheckCircle2,
  Phone,
  Mail,
  MessageCircle,
  ExternalLink,
  MapPin,
  FileText,
  Calendar,
  Sparkles,
  BedDouble,
  ShowerHead,
  Maximize2,
  Clapperboard,
  Zap,
  UserCheck,
  Loader2,
  Home,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import api from '../services/api';
import {
  getHostPhone,
  buildWhatsAppUrl,
  buildPropertyWhatsAppMessage,
  getHostRoleLabel,
} from '../utils/whatsapp';
import {
  getPropertyCoverImage,
  formatPropertyPrice,
  getListingBadge,
  getPropertySpecs,
  normalizeListingType,
} from '../utils/propertyHelpers';

export default function HostPublicProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromPropertyId = searchParams.get('fromProperty');

  const { user: currentUser } = useSelector((state) => state.auth || {});

  const [host, setHost] = useState(null);
  const [properties, setProperties] = useState([]);
  const [stats, setStats] = useState({
    total_listings: 0,
    residences_count: 0,
    rentals_count: 0,
    sales_count: 0,
    cities: [],
  });
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadHostProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/user/hosts/${id}`);
        if (!isMounted) return;
        setHost(res.data?.host || null);
        setProperties(Array.isArray(res.data?.properties) ? res.data.properties : []);
        if (res.data?.stats) {
          setStats(res.data.stats);
        }
      } catch (err) {
        if (!isMounted) return;
        setError(
          err.response?.data?.error ||
            'Impossible de charger le profil de ce propriétaire.'
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadHostProfile();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const categoryTabs = useMemo(
    () => [
      { id: 'all', label: 'Toutes les offres', count: stats.total_listings || properties.length },
      { id: 'residence', label: 'Résidences meublées', count: stats.residences_count || 0 },
      { id: 'rental', label: 'Locations', count: stats.rentals_count || 0 },
      { id: 'sale', label: 'Ventes & Terrains', count: stats.sales_count || 0 },
    ],
    [stats, properties.length]
  );

  const filteredProperties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return properties.filter((item) => {
      const type = normalizeListingType(item);
      if (activeTab === 'residence' && type !== 'residence') return false;
      if (activeTab === 'rental' && type !== 'rental' && type !== 'rent_land') return false;
      if (activeTab === 'sale' && type !== 'sale_house' && type !== 'sale_land') return false;

      if (q) {
        const haystack = `${item.title || ''} ${item.city || ''} ${item.quarter || ''} ${
          item.locality || ''
        } ${item.description || ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [properties, activeTab, searchQuery]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F6F0] flex flex-col items-center justify-center gap-3 p-6">
        <Loader2 className="w-10 h-10 text-[#123C32] animate-spin" />
        <p className="text-sm font-bold text-slate-600">
          Chargement du profil du propriétaire…
        </p>
      </div>
    );
  }

  if (error || !host) {
    return (
      <div className="min-h-screen bg-[#F8F6F0] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-[#123C32]/10 text-[#123C32] flex items-center justify-center">
          <Building2 className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900">
          {error || 'Propriétaire introuvable'}
        </h2>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="px-6 py-2.5 rounded-2xl bg-[#123C32] text-[#E5C78B] text-xs font-extrabold cursor-pointer"
        >
          Retour
        </button>
      </div>
    );
  }

  const displayName =
    host.display_name ||
    host.company_name ||
    `${host.first_name || 'Propriétaire'} ${host.last_name || 'IMOYA'}`.trim();

  const roleLabel = getHostRoleLabel(host);
  const phone = getHostPhone(host);
  const email = host.email || '';
  const whatsappUrl = buildWhatsAppUrl(
    phone,
    buildPropertyWhatsAppMessage(null, displayName)
  );

  const memberSince = host.created_at
    ? new Date(host.created_at).toLocaleDateString('fr-FR', {
        month: 'long',
        year: 'numeric',
      })
    : null;

  const isMyOwnProfile = Boolean(
    currentUser &&
      (String(currentUser.id) === String(host.id) ||
        String(currentUser.entity_id || currentUser.id) ===
          String(host.entity_id || host.id))
  );

  const initials = host.company_name
    ? host.company_name.trim().slice(0, 2).toUpperCase()
    : `${host.first_name?.[0] || ''}${host.last_name?.[0] || ''}`.toUpperCase() || 'IM';

  return (
    <div className="min-h-screen bg-[#F8F6F0] pb-28">
      {/* 🧭 BARRE DE NAVIGATION SUPÉRIEURE */}
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E7E8E3] px-4 md:px-10 py-3.5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-slate-700 hover:text-[#123C32] font-bold text-sm transition cursor-pointer"
        >
          <span className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition">
            <ChevronLeft className="w-5 h-5" />
          </span>
          <span>Retour</span>
        </button>

        <h1 className="text-sm sm:text-base font-extrabold text-[#123C32] truncate">
          Vitrine Propriétaire · {displayName}
        </h1>

        {fromPropertyId ? (
          <button
            type="button"
            onClick={() => navigate(`/properties/${fromPropertyId}`)}
            className="px-3.5 py-2 rounded-xl bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] text-xs font-extrabold transition cursor-pointer"
          >
            Revenir à l'annonce
          </button>
        ) : isMyOwnProfile ? (
          <Link
            to="/profile"
            className="px-3.5 py-2 rounded-xl bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] text-xs font-extrabold transition"
          >
            Mon espace privé
          </Link>
        ) : (
          <div className="w-9" />
        )}
      </nav>

      {/* BANNIÈRE SI LE PROPRIÉTAIRE CONSULTE SA PROPRE VITRINE */}
      {isMyOwnProfile && (
        <div className="bg-[#123C32]/10 border-b border-[#123C32]/20 px-4 py-2.5">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-bold text-[#123C32]">
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#28665A] shrink-0" />
              <span>
                Aperçu public : voici comment les clients voient votre profil et votre catalogue d'annonces.
              </span>
            </span>
            <Link
              to="/profile"
              className="underline font-extrabold hover:text-[#28665A] shrink-0"
            >
              Gérer mon profil →
            </Link>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        {/* ========================================================= */}
        {/* 1. CARTE PROFIL HARMONISÉE (MÊME DESIGN SYSTEM QUE PROFILE) */}
        {/* ========================================================= */}
        <section className="bg-white rounded-3xl shadow-md border border-[#E7E8E3] overflow-hidden">
          {/* Bannière architecturale IMOYA */}
          <div className="h-36 sm:h-44 bg-gradient-to-r from-[#123C32] via-[#184d40] to-[#28665A] relative overflow-hidden px-6 sm:px-8 pt-5 flex items-start justify-between">
            <div className="absolute -right-12 -bottom-16 w-72 h-72 rounded-full bg-[#E5C78B]/15 blur-2xl pointer-events-none" />
            <div className="absolute left-1/3 -top-12 w-52 h-52 rounded-full bg-white/5 blur-xl pointer-events-none" />

            <div className="relative z-10 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-xs border border-white/15 text-[#E5C78B] text-xs font-extrabold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Profil Officiel Certifié IMOYA</span>
            </div>

            {stats.cities?.length > 0 && (
              <div className="relative z-10 hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/25 border border-white/15 text-white text-xs font-bold">
                <MapPin className="w-3.5 h-3.5 text-[#E5C78B]" />
                <span>{stats.cities.join(' · ')}</span>
              </div>
            )}
          </div>

          <div className="px-6 sm:px-8 pb-7 relative">
            {/* AVATAR SUPERPOSÉ + ACTIONS DE CONTACT DIRECT */}
            <div className="relative -mt-14 sm:-mt-16 mb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="relative inline-block self-start">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl border-4 border-white overflow-hidden bg-[#123C32] shadow-xl flex items-center justify-center select-none ring-2 ring-[#E5C78B]/60">
                  {host.company_name ? (
                    <Building2 className="w-11 h-11 text-[#E5C78B]" />
                  ) : (
                    <span className="text-2xl sm:text-3xl font-black text-[#E5C78B] tracking-wider">
                      {initials}
                    </span>
                  )}
                </div>
                <span
                  title="Identité vérifiée par IMOYA"
                  className="absolute -bottom-1 -right-1 w-8 h-8 rounded-xl bg-[#E5C78B] text-[#123C32] border-2 border-white shadow-md flex items-center justify-center"
                >
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              </div>

              {/* BOUTONS DE CONTACT DIRECT (WHATSAPP, APPEL, EMAIL) */}
              <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-extrabold text-xs sm:text-sm shadow-md transition active:scale-95"
                  >
                    <MessageCircle className="w-4 h-4 fill-current" />
                    <span>Contacter sur WhatsApp</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-85" />
                  </a>
                )}

                {phone && (
                  <a
                    href={`tel:${phone}`}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#F8F6F0] hover:bg-slate-200/70 border border-[#E7E8E3] text-slate-900 font-extrabold text-xs sm:text-sm transition"
                  >
                    <Phone className="w-4 h-4 text-[#123C32]" />
                    <span>{phone}</span>
                  </a>
                )}

                {email && (
                  <a
                    href={`mailto:${email}`}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] font-extrabold text-xs sm:text-sm transition"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Email</span>
                  </a>
                )}
              </div>
            </div>

            {/* NOM, BADGES & GRILLE D'INFORMATIONS DU PROPRIÉTAIRE */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    {displayName}
                  </h2>

                  <span className="inline-flex items-center gap-1 text-xs font-extrabold px-3 py-1 rounded-full bg-[#123C32]/10 text-[#123C32] border border-[#123C32]/20">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>{roleLabel}</span>
                  </span>

                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Identité Vérifiée</span>
                  </span>
                </div>

                {memberSince && (
                  <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#28665A]" />
                    <span>Membre actif sur IMOYA depuis {memberSince}</span>
                  </p>
                )}
              </div>

              {/* 4 CARTES D'INFORMATIONS CLÉS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3]">
                  <div className="w-9 h-9 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4 h-4 fill-current" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] text-slate-400 font-bold uppercase block">
                      Numéro WhatsApp
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold text-slate-800 truncate block">
                      {phone || 'Non renseigné'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3]">
                  <div className="w-9 h-9 rounded-xl bg-[#123C32] text-[#E5C78B] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] text-slate-400 font-bold uppercase block">
                      Email de contact
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold text-slate-800 truncate block">
                      {email || 'Non renseigné'}
                    </span>
                  </div>
                </div>

                {host.rccm_number ? (
                  <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3]">
                    <div className="w-9 h-9 rounded-xl bg-[#E5C78B]/30 text-[#123C32] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] text-slate-400 font-bold uppercase block">
                        Registre RCCM
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold text-slate-800 truncate block">
                        {host.rccm_number}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3]">
                    <div className="w-9 h-9 rounded-xl bg-[#123C32]/10 text-[#123C32] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] text-slate-400 font-bold uppercase block">
                        Statut Juridique
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold text-slate-800 truncate block">
                        {host.account_type === 'company'
                          ? 'Agence / Société'
                          : 'Propriétaire Particulier'}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3]">
                  <div className="w-9 h-9 rounded-xl bg-[#28665A] text-white flex items-center justify-center shrink-0">
                    <Home className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] text-slate-400 font-bold uppercase block">
                      Catalogue actif
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold text-slate-800 truncate block">
                      {stats.total_listings} offre{stats.total_listings > 1 ? 's' : ''} en ligne
                    </span>
                  </div>
                </div>
              </div>

              {host.company_address && (
                <div className="flex items-center gap-2 text-xs text-slate-600 bg-[#F8F6F0] px-4 py-3 rounded-2xl border border-[#E7E8E3]">
                  <MapPin className="w-4 h-4 text-[#123C32] shrink-0" />
                  <span className="text-slate-400 font-semibold">Siège / Adresse :</span>
                  <span className="font-bold text-slate-800">{host.company_address}</span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 2. CATALOGUE DES ANNONCES DU PROPRIÉTAIRE                 */}
        {/* ========================================================= */}
        <section className="space-y-6">
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7E8E3] shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  Offres publiées par {displayName} ({filteredProperties.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Cliquez sur une annonce pour voir tous les détails ou contactez directement le propriétaire sur WhatsApp.
                </p>
              </div>

              {/* Barre de recherche rapide dans les annonces du propriétaire */}
              {properties.length > 2 && (
                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filtrer par quartier, ville, titre…"
                    className="w-full pl-10 pr-8 py-2.5 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3] focus:border-[#123C32] outline-none text-xs font-medium text-slate-800"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Onglets de filtrage par catégorie avec compteurs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {categoryTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer ${
                      isActive
                        ? 'bg-[#123C32] text-[#E5C78B] shadow-sm'
                        : 'bg-[#F8F6F0] text-slate-600 hover:bg-slate-200/60 border border-[#E7E8E3]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        isActive
                          ? 'bg-[#E5C78B] text-[#123C32]'
                          : 'bg-white text-slate-600'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredProperties.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 border border-[#E7E8E3] text-center space-y-3">
              <Home className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-base font-extrabold text-slate-800">
                Aucune annonce correspondante
              </h3>
              <p className="text-xs text-slate-500">
                Aucune offre ne correspond à ce filtre pour le moment.
              </p>
              {(activeTab !== 'all' || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#123C32] text-[#E5C78B] text-xs font-extrabold cursor-pointer"
                >
                  Afficher toutes les annonces
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProperties.map((item) => {
                const cover = getPropertyCoverImage(item);
                const priceInfo = formatPropertyPrice(item);
                const badge = getListingBadge(item);
                const specs = getPropertySpecs(item);
                const isCurrentFromProperty =
                  fromPropertyId && String(item.id) === String(fromPropertyId);
                const targetPath = item.is_dedicated_rental
                  ? `/rentals/${item.id}`
                  : `/properties/${item.id}`;
                const itemWhatsappUrl = buildWhatsAppUrl(
                  phone,
                  buildPropertyWhatsAppMessage(item, displayName)
                );

                return (
                  <div
                    key={item.id}
                    className={`group bg-white rounded-3xl border overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col ${
                      isCurrentFromProperty
                        ? 'border-[#123C32] ring-2 ring-[#E5C78B]'
                        : 'border-[#E7E8E3]'
                    }`}
                  >
                    {/* Image de couverture */}
                    <div
                      onClick={() => navigate(targetPath)}
                      className="relative h-56 w-full overflow-hidden bg-slate-200 cursor-pointer"
                    >
                      <img
                        src={cover}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />

                      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-extrabold text-white shadow-sm ${badge.bgClass}`}
                        >
                          {badge.emoji} {badge.label}
                        </span>

                        {item.is_boosted && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-500 text-white flex items-center gap-1 shadow-sm">
                            <Zap className="w-3 h-3 fill-current" />
                            <span>À la Une</span>
                          </span>
                        )}
                      </div>

                      {item.video_url && (
                        <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-xl bg-black/75 text-[#E5C78B] text-[11px] font-bold flex items-center gap-1.5 backdrop-blur-xs">
                          <Clapperboard className="w-3.5 h-3.5" />
                          <span>Vidéo Réel</span>
                        </span>
                      )}

                      {isCurrentFromProperty && (
                        <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-xl bg-[#123C32] text-[#E5C78B] text-[10px] font-extrabold">
                          Annonce consultée
                        </span>
                      )}
                    </div>

                    {/* Corps de la carte */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div
                        onClick={() => navigate(targetPath)}
                        className="cursor-pointer space-y-1.5"
                      >
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            {item.city || 'Abidjan'}
                            {item.quarter ? ` • ${item.quarter}` : ''}
                            {item.locality ? ` • ${item.locality}` : ''}
                          </span>
                        </div>

                        <h3 className="font-extrabold text-slate-900 text-base line-clamp-1 group-hover:text-[#123C32] transition-colors">
                          {item.title}
                        </h3>

                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-slate-100">
                        {/* Prix & Caractéristiques */}
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="text-lg font-black text-[#123C32]">
                              {priceInfo.formattedAmount}
                            </span>
                            <span className="text-xs font-bold text-slate-500 ml-1">
                              {priceInfo.label}
                            </span>
                          </div>

                          <div className="flex items-center gap-2.5 text-xs text-slate-600 font-semibold">
                            {specs.rooms && (
                              <span className="inline-flex items-center gap-1">
                                <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                                {specs.rooms}p
                              </span>
                            )}
                            {specs.bathrooms && (
                              <span className="inline-flex items-center gap-1">
                                <ShowerHead className="w-3.5 h-3.5 text-slate-400" />
                                {specs.bathrooms}
                              </span>
                            )}
                            {specs.surface && (
                              <span className="inline-flex items-center gap-1">
                                <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                                {specs.surface}m²
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Actions : Voir le bien + WhatsApp direct sur ce bien */}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => navigate(targetPath)}
                            className="flex-1 py-2.5 px-3 rounded-xl bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] text-xs font-extrabold transition cursor-pointer"
                          >
                            Voir les détails
                          </button>

                          {itemWhatsappUrl && (
                            <a
                              href={itemWhatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Contacter sur WhatsApp pour cette offre"
                              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-extrabold transition shadow-xs"
                            >
                              <MessageCircle className="w-4 h-4 fill-current" />
                              <span>WhatsApp</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
