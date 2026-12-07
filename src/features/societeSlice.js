import { createSlice } from '@reduxjs/toolkit';
import { SITE_CONFIG } from '../config/siteConfig';
import { DEFAULT_PRIMARY_COLOR } from '../theme/themes';

const initialState = {
  data: {
    id: import.meta.env.SOC_ID || '',
    name: SITE_CONFIG.brand.entreprise || 'BNI',
    description: "BANQUE NATIONALE D'INVESTISSEMENT",
    code: import.meta.env.SOC_CODE || 'CI092',
    logoBase64: null,
    phone: SITE_CONFIG.contact.phone || '+225 27 20 00 00',
    email: '',
    address: '',
    slogan: SITE_CONFIG.footer.tagline || '',
    color: DEFAULT_PRIMARY_COLOR,
    raw: null,
  },
};

const societeSlice = createSlice({
  name: 'societe',
  initialState,
  reducers: {
    setSocieteData: (state, action) => {
      const raw = action.payload;
      if (!raw) return;
      state.data = {
        id: raw.lg_socid || state.data.id,
        name: raw.str_socname || state.data.name,
        description: raw.str_socdescription || state.data.description,
        code: raw.str_soccode || state.data.code,
        logoBase64: raw.logo_base64 || null,
        phone: raw.str_socphone || state.data.phone,
        email: raw.str_socmail || state.data.email,
        address: raw.str_socaddress || state.data.address,
        slogan: raw.str_socslogan || state.data.slogan,
        color: raw.str_soccolor || state.data.color,
        appLink: raw.str_soclienapp || '',
        raw,
      };
    },
  },
});

export const { setSocieteData } = societeSlice.actions;
export default societeSlice.reducer;
