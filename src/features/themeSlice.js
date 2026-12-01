import { createSlice } from '@reduxjs/toolkit';
import { THEMES } from '../theme/themes';

const initialThemeKey = 'vertBlanc';

const initialState = {
  theme: THEMES[initialThemeKey],
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setCustomPrimaryColor: (state, action) => {
      const color = action.payload;
      if (color && typeof color === 'string') {
        state.theme = {
          ...state.theme,
          colors: {
            ...state.theme.colors,
            primary: color,
          },
        };
      }
    },
  },
});

export const { setCustomPrimaryColor } = themeSlice.actions;
export default themeSlice.reducer;
