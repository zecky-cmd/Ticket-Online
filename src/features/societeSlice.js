import { createSlice } from '@reduxjs/toolkit';
import { SITE_CONFIG } from '../config/siteConfig';
import { DEFAULT_PRIMARY_COLOR } from '../theme/themes';

/**
 * Modèle société normalisé (REGLE.md) :
 * camelCase, préfixe métier `soc` conservé, structure API préservée.
 * Aucune donnée brute n'est stockée (pas de `raw`).
 */
const initialState = {
  data: {
    socId: SITE_CONFIG.societe.id ?? null,
    socName: SITE_CONFIG.brand.entreprise || 'BNI',
    socDescription: "BANQUE NATIONALE D'INVESTISSEMENT",
    socCode: SITE_CONFIG.societe.code ?? null,
    socLogo: null,
    logoUrl: null,
    logoBase64: null,
    socPaysId: null,
    socAddress: '',
    socMail: '',
    socPhone: SITE_CONFIG.contact.phone ?? null,
    socLienApp: '',
    socSlogan: SITE_CONFIG.footer.tagline || '',
    socColor: DEFAULT_PRIMARY_COLOR,
    socLogoSec: null,
    socSong: null,
    socModeAuth: null,
    socNbreReservDay: null,
  },
};

const societeSlice = createSlice({
  name: 'societe',
  initialState,
  reducers: {
    /**
     * Reçoit un modèle société DÉJÀ normalisé
     * (voir societeService.normalizeSociete) et le fusionne avec les valeurs
     * par défaut de siteConfig.
     */
    setSocieteData: (state, action) => {
      if (!action.payload) return;
      state.data = { ...state.data, ...action.payload };
    },
  },
});

export const { setSocieteData } = societeSlice.actions;
export default societeSlice.reducer;
