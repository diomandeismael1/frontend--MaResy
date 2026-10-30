// src/pages/HostPublicProfilePage.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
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

const CATEGORY_TABS = [
  { id: 'all', label: 'Toutes les annonces' },
  { id: 'residence', label: 'Résidences meublées' },
  { id: 'rental', label: 'Locations' },
  { id: 'sale', label: 'Ventes & Terrains' },
];

export default function HostPublicProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromPropertyId = searchParams.get('fromProperty');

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
            "Impossible de charger le profil de ce propriétaire."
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

  const filteredProperties = useMemo(() => {
    if (activeTab === 'all') return properties;
    return properties.filter((item) => {
      const type = normalizeListingType(item);
      if (activeTab === 'residence') return type === 'residence';
      if (activeTab === 'rental') return type === 'rental' || type === 'rent_land';
      if (activeTab === 'sale') return type === 'sale_house' || type === 'sale_land';
      return true;
    });
  }, [properties, activeTab]);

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

  return (
    <div className="min-h-screen bg-[#F8F6F0] pb-24">
      {/* 🧭 BARRE SUPÉRIEURE */}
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
          Profil Propriétaire · {displayName}
        </h1>

        {fromPropertyId ? (
          <button
            type="button"
            onClick={() => navigate(`/properties/${fromPropertyId}`)}
            className="px-3.5 py-2 rounded-xl bg-[#123C32]/10 hover:bg-[#123C32] text-[#123C32] hover:text-[#E5C78B] text-xs font-extrabold transition cursor-pointer"
          >
            Revenir à l'annonce
          </button>
        ) : (
          <div className="w-9" />
        )}
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        {/* 🏛️ EN-TÊTE IDENTITÉ DU PROPRIÉTAIRE / AGENCE */}
        <section className="bg-[#123C32] text-white rounded-3xl p-6 sm:p-8 border border-[#28665A] shadow-xl space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="w-20 h-20 rounded-3xl bg-[#28665A]/70 border-2 border-[#E5C78B] text-[#E5C78B] flex items-center justify-center font-black text-3xl shrink-0 shadow-lg">
                {host.company_name ? (
                  <Building2 className="w-10 h-10 text-[#E5C78B]" />
                ) : (
                  (displayName?.[0] || 'I').toUpperCase()
                )}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                    {displayName}
                  </h2>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold bg-[#E5C78B] text-[#123C32]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Identité Vérifiée</span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-200">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 border border-white/15 font-bold text-[#E5C78B]">
                    <UserCheck className="w-4 h-4" />
                    <span>{roleLabel}</span>
                  </span>

                  {memberSince && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 border border-white/10">
                      <Calendar className="w-3.5 h-3.5 text-[#E5C78B]" />
                      <span>Membre depuis {memberSince}</span>
                    </span>
                  )}

                  {stats.cities?.length > 0 && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 border border-white/10">
                      <MapPin className="w-3.5 h-3.5 text-[#E5C78B]" />
                      <span>{stats.cities.join(', ')}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* BOUTONS DE CONTACT RAPIDE (WHATSAPP EN PRIORITÉ) */}
            <div className="flex flex-wrap items-center gap-3">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-extrabold text-xs sm:text-sm shadow-lg transition active:scale-95"
                >
                  <MessageCircle className="w-5 h-5 fill-current" />
                  <span>Écrire sur WhatsApp</span>
                  <ExternalLink className="w-4 h-4 opacity-85" />
                </a>
              )}

              {phone && (
                <a
                  href={`tel:${phone}`}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs sm:text-sm transition"
                >
                  <Phone className="w-4 h-4 text-[#E5C78B]" />
                  <span>{phone}</span>
                </a>
              )}

              {email && (
                <a
                  href={`mailto:${email}`}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-[#E5C78B] hover:brightness-105 text-[#123C32] font-extrabold text-xs sm:text-sm transition"
                >
                  <Mail className="w-4 h-4" />
                  <span>Envoyer un email</span>
                </a>
              )}
            </div>
          </div>

          {/* GRILLE D'INFORMATIONS DÉTAILLÉES DU PROPRIÉTAIRE */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-white/15 text-xs">
            <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
              <span className="text-slate-300 block mb-1">Contact WhatsApp & Téléphone</span>
              <span className="font-extrabold text-white text-sm">
                {phone || 'Non renseigné'}
              </span>
            </div>

            <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
              <span className="text-slate-300 block mb-1">Adresse Email</span>
              <span className="font-extrabold text-white text-sm truncate block">
                {email || 'Non renseignée'}
              </span>
            </div>

            {host.rccm_number ? (
              <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
                <span className="text-slate-300 block mb-1">Registre du Commerce (RCCM)</span>
                <span className="font-extrabold text-[#E5C78B] text-sm">
                  {host.rccm_number}
                </span>
              </div>
            ) : (
              <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
                <span className="text-slate-300 block mb-1">Statut du compte</span>
                <span className="font-extrabold text-[#E5C78B] text-sm">
                  {host.account_type === 'company' ? 'Entreprise / Agence' : 'Propriétaire Particulier'}
                </span>
              </div>
            )}

            <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
              <span className="text-slate-300 block mb-1">Catalogue actif sur IMOYA</span>
              <span className="font-extrabold text-white text-sm">
                {stats.total_listings} offre{stats.total_listings > 1 ? 's' : ''} publiée{stats.total_listings > 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {host.company_address && (
            <div className="flex items-center gap-2 text-xs text-slate-200 bg-white/5 px-4 py-2.5 rounded-2xl border border-white/10">
              <MapPin className="w-4 h-4 text-[#E5C78B] shrink-0" />
              <span>Adresse du siège / bureau :</span>
              <span className="font-bold text-white">{host.company_address}</span>
            </div>
          )}
        </section>

        {/* 🏘️ CATALOGUE DES ANNONCES DU PROPRIÉTAIRE */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Annonces publiées par {displayName} ({filteredProperties.length})
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Consultez les biens disponibles et contactez directement le propriétaire sur WhatsApp pour chaque offre.
              </p>
            </div>

            {/* Filtres par type d'offre */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {CATEGORY_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer ${
                      isActive
                        ? 'bg-[#123C32] text-[#E5C78B] shadow-sm'
                        : 'bg-white text-slate-600 hover:bg-slate-100 border border-[#E7E8E3]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredProperties.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 border border-[#E7E8E3] text-center space-y-3">
              <Home className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-base font-extrabold text-slate-800">
                Aucune annonce dans cette catégorie
              </h3>
              <p className="text-xs text-slate-500">
                Essayez un autre filtre pour voir les autres biens de ce propriétaire.
              </p>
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

