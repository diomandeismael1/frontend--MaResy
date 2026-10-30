// src/components/property/OwnerProfileSection.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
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
  ChevronRight,
  BedDouble,
  Maximize2,
  UserCheck,
} from 'lucide-react';
import api from '../../services/api';
import {
  getHostPhone,
  buildWhatsAppUrl,
  buildPropertyWhatsAppMessage,
  getHostRoleLabel,
} from '../../utils/whatsapp';
import {
  getPropertyCoverImage,
  formatPropertyPrice,
  getListingBadge,
  getPropertySpecs,
} from '../../utils/propertyHelpers';

export default function OwnerProfileSection({ property }) {
  const navigate = useNavigate();
  const [hostProfile, setHostProfile] = useState(null);
  const [otherListings, setOtherListings] = useState([]);
  const [totalListingsCount, setTotalListingsCount] = useState(0);

  const rawHost = hostProfile || property?.host || {};
  const hostId =
    rawHost?.entity_id ||
    rawHost?.id ||
    property?.host_id ||
    property?.user_id ||
    null;

  useEffect(() => {
    if (!hostId) return undefined;
    let isMounted = true;

    const fetchHostDetails = async () => {
      try {
        const res = await api.get(`/user/hosts/${hostId}`);
        if (!isMounted) return;
        const data = res.data || {};
        if (data.host) {
          setHostProfile(data.host);
        }
        const allProps = Array.isArray(data.properties) ? data.properties : [];
        setTotalListingsCount(allProps.length);

        const currentId = String(property?.id || '');
        const currentEntityId = String(property?.entity_id || property?.id || '');
        const filtered = allProps.filter(
          (item) =>
            String(item.id) !== currentId &&
            String(item.entity_id || item.id) !== currentEntityId
        );
        setOtherListings(filtered.slice(0, 3));
      } catch (err) {
        console.warn('[OwnerProfileSection] Impossible de charger les annonces du propriétaire:', err);
      }
    };

    fetchHostDetails();
    return () => {
      isMounted = false;
    };
  }, [hostId, property?.id, property?.entity_id]);

  const displayName =
    rawHost?.display_name ||
    rawHost?.company_name ||
    `${rawHost?.first_name || 'Propriétaire'} ${rawHost?.last_name || 'IMOYA'}`.trim();

  const roleLabel = getHostRoleLabel(rawHost);
  const phone = getHostPhone(rawHost);
  const email = rawHost?.manager_email || rawHost?.email || '';
  const whatsappUrl = buildWhatsAppUrl(
    phone,
    buildPropertyWhatsAppMessage(property, displayName)
  );

  const memberSince = rawHost?.created_at
    ? new Date(rawHost.created_at).toLocaleDateString('fr-FR', {
        month: 'long',
        year: 'numeric',
      })
    : null;

  const handleGoToProfile = () => {
    if (!hostId) return;
    const query = property?.id ? `?fromProperty=${encodeURIComponent(property.id)}` : '';
    navigate(`/hosts/${hostId}${query}`);
  };

  return (
    <div className="space-y-6">
      {/* 👤 CARTE PROFIL DU PROPRIÉTAIRE / AGENCE */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Bandeau supérieur identité */}
        <div className="p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div
            onClick={hostId ? handleGoToProfile : undefined}
            className={`flex items-start sm:items-center gap-4 ${
              hostId ? 'cursor-pointer group' : ''
            }`}
          >
            <div className="w-16 h-16 rounded-2xl bg-[#123C32] text-[#E5C78B] border-2 border-[#E5C78B]/50 flex items-center justify-center font-black text-2xl shrink-0 shadow-md group-hover:scale-105 transition-transform">
              {rawHost?.company_name ? (
                <Building2 className="w-8 h-8 text-[#E5C78B]" />
              ) : (
                (displayName?.[0] || 'I').toUpperCase()
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-extrabold text-slate-900 text-lg group-hover:text-[#123C32] transition-colors">
                  {displayName}
                </h4>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Vérifié</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 font-bold text-[#123C32] bg-[#123C32]/10 px-2.5 py-0.5 rounded-lg">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{roleLabel}</span>
                </span>

                {totalListingsCount > 0 && (
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-lg">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>
                      {totalListingsCount} annonce{totalListingsCount > 1 ? 's' : ''} active
                      {totalListingsCount > 1 ? 's' : ''}
                    </span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {hostId && (
            <button
              type="button"
              onClick={handleGoToProfile}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#F8F6F0] hover:bg-[#123C32] text-[#123C32] hover:text-[#E5C78B] border border-[#123C32]/20 text-xs font-extrabold transition cursor-pointer shrink-0"
            >
              <span>Voir le profil & ses annonces</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Détails et coordonnées du propriétaire */}
        <div className="px-6 pb-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 border-t border-slate-100 pt-4 bg-slate-50/50">
          {rawHost?.rccm_number && (
            <div className="flex items-center gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-slate-200/80">
              <FileText className="w-4 h-4 text-[#123C32] shrink-0" />
              <span className="text-slate-400">RCCM :</span>
              <span className="font-bold text-slate-800 truncate">{rawHost.rccm_number}</span>
            </div>
          )}

          {rawHost?.company_address && (
            <div className="flex items-center gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-slate-200/80">
              <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-slate-400">Siège :</span>
              <span className="font-bold text-slate-800 truncate">{rawHost.company_address}</span>
            </div>
          )}

          {phone && (
            <div className="flex items-center gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-slate-200/80">
              <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-slate-400">WhatsApp / Tél :</span>
              <span className="font-bold text-slate-800">{phone}</span>
            </div>
          )}

          {memberSince && (
            <div className="flex items-center gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-slate-200/80">
              <Calendar className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="text-slate-400">Membre depuis :</span>
              <span className="font-bold text-slate-800">{memberSince}</span>
            </div>
          )}
        </div>

        {/* Barre d'actions de contact direct (WhatsApp, Appel, Email) */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200/80 flex flex-wrap items-center gap-2.5">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs sm:text-sm font-extrabold shadow-md hover:shadow-lg transition active:scale-95"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>Contacter sur WhatsApp</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>
          )}

          {phone && (
            <a
              href={`tel:${phone}`}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-xs sm:text-sm font-bold text-slate-800 transition"
            >
              <Phone className="w-4 h-4 text-[#123C32]" />
              <span>Appeler</span>
            </a>
          )}

          {email && (
            <a
              href={`mailto:${email}?subject=${encodeURIComponent(
                `IMOYA - Demande d'information : ${property?.title || ''}`
              )}`}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] text-xs sm:text-sm font-bold transition"
            >
              <Mail className="w-4 h-4" />
              <span>Email</span>
            </a>
          )}
        </div>
      </div>

      {/* 🏘️ APERÇU DES AUTRES ANNONCES DE CE PROPRIÉTAIRE */}
      {otherListings.length > 0 && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h4 className="font-extrabold text-slate-900 text-base sm:text-lg">
                Autres annonces de {displayName}
              </h4>
              <p className="text-xs text-slate-500">
                Découvrez les autres offres proposées par ce propriétaire sur IMOYA
              </p>
            </div>

            {hostId && (
              <button
                type="button"
                onClick={handleGoToProfile}
                className="inline-flex items-center gap-1 text-xs font-extrabold text-[#123C32] hover:text-[#28665A] underline cursor-pointer"
              >
                <span>Tout voir ({totalListingsCount})</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {otherListings.map((item) => {
              const cover = getPropertyCoverImage(item);
              const priceInfo = formatPropertyPrice(item);
              const badge = getListingBadge(item);
              const specs = getPropertySpecs(item);
              const targetPath = item.is_dedicated_rental
                ? `/rentals/${item.id}`
                : `/properties/${item.id}`;

              return (
                <div
                  key={item.id}
                  onClick={() => navigate(targetPath)}
                  className="group rounded-2xl border border-slate-200 overflow-hidden bg-slate-50/60 hover:bg-white hover:shadow-md transition cursor-pointer flex flex-col"
                >
                  <div className="relative h-36 w-full overflow-hidden bg-slate-200">
                    <img
                      src={cover}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span
                      className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white shadow-xs ${badge.bgClass}`}
                    >
                      {badge.shortLabel}
                    </span>
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-semibold truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">
                          {item.city || 'Abidjan'}
                          {item.quarter ? ` • ${item.quarter}` : ''}
                        </span>
                      </div>
                      <h5 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-1 mt-0.5 group-hover:text-[#123C32]">
                        {item.title}
                      </h5>
                    </div>

                    <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2">
                      <span className="font-extrabold text-[#123C32] text-xs sm:text-sm">
                        {priceInfo.full}
                      </span>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        {specs.rooms && (
                          <span className="inline-flex items-center gap-0.5">
                            <BedDouble className="w-3 h-3" /> {specs.rooms}p
                          </span>
                        )}
                        {specs.surface && (
                          <span className="inline-flex items-center gap-0.5">
                            <Maximize2 className="w-3 h-3" /> {specs.surface}m²
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

