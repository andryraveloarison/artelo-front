import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface Contest {
  id: string;
  title: string;
  description: string;
  reference_audio_url: string;
  duration_seconds: number;
  status: 'active' | 'voting' | 'completed';
  end_at: string;
  created_at: string;
  created_by: string;
  covers_count?: number;
  cover_image_url?: string | null;
  cover_color?: string | null;
  voting_duration_seconds?: number;
  voting_end_at?: string | null;
}

export interface Creation {
  id: string;
  user_id: string;
  audio_url: string;
  created_at: string;
  username: string;
  elo: number;
  avatar_url: string | null;
  average_score: number;
  vote_count: number;
  elo_gain?: number;
  my_vote?: number | null;
}

export type Cover = Creation;

export interface ContestDetail extends Contest {
  covers: Creation[];
}

export interface LeaderboardUser {
  id: string;
  username: string;
  elo: number;
  avatar_url: string | null;
  role: string;
  covers_count?: number;
}

interface ContestState {
  contests: Contest[];
  selectedContest: ContestDetail | null;
  leaderboard: LeaderboardUser[];
  loading: boolean;
  error: string | null;
}

const initialState: ContestState = {
  contests: [],
  selectedContest: null,
  leaderboard: [],
  loading: false,
  error: null,
};

const contestSlice = createSlice({
  name: 'contest',
  initialState,
  reducers: {
    setContests(state, action: PayloadAction<Contest[]>) {
      state.contests = action.payload;
    },
    setSelectedContest(state, action: PayloadAction<ContestDetail | null>) {
      state.selectedContest = action.payload;
    },
    setLeaderboard(state, action: PayloadAction<LeaderboardUser[]>) {
      state.leaderboard = action.payload;
    },
    setContestLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setContestError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export const { setContests, setSelectedContest, setLeaderboard, setContestLoading, setContestError } = contestSlice.actions;
export default contestSlice.reducer;
