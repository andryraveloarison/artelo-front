import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface Profile {
  id: string;
  username: string;
  elo: number;
  role: 'user' | 'admin';
  avatar_url: string | null;
  tiktok?: string | null;
  facebook?: string | null;
  instagram?: string | null;
}

interface AuthState {
  session: any | null;
  profile: Profile | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  session: null,
  profile: null,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<any>) {
      state.session = action.payload;
    },
    setProfile(state, action: PayloadAction<Profile | null>) {
      state.profile = action.payload;
    },
    setAuthLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setAuthError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
    clearAuth(state) {
      state.session = null;
      state.profile = null;
      state.error = null;
    },
  },
});

export const { setSession, setProfile, setAuthLoading, setAuthError, clearAuth } = authSlice.actions;
export default authSlice.reducer;
