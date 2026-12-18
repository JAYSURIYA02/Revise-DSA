import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  createProblemApi,
  deleteProblemApi,
  fetchProblemsApi,
  markRevisedApi,
  updateConfidenceApi,
  updateProblemApi,
} from '../../api/problemsApi.js';

function sortProblemsByRevision(problems) {
  return [...problems].sort((a, b) => {
    const dateCompare = a.next_revision_date.localeCompare(b.next_revision_date);
    if (dateCompare !== 0) return dateCompare;
    return b.id - a.id;
  });
}

export const fetchProblems = createAsyncThunk(
  'problems/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchProblemsApi();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addProblem = createAsyncThunk(
  'problems/add',
  async (problemData, { rejectWithValue }) => {
    try {
      return await createProblemApi(problemData);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateProblem = createAsyncThunk(
  'problems/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      return await updateProblemApi(id, data);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateProblemConfidence = createAsyncThunk(
  'problems/updateConfidence',
  async ({ id, confidence }, { rejectWithValue }) => {
    try {
      return await updateConfidenceApi(id, confidence);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const markProblemRevised = createAsyncThunk(
  'problems/markRevised',
  async (id, { rejectWithValue }) => {
    try {
      return await markRevisedApi(id);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteProblem = createAsyncThunk(
  'problems/delete',
  async (id, { rejectWithValue }) => {
    try {
      await deleteProblemApi(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const problemsSlice = createSlice({
  name: 'problems',
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProblems.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProblems.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = sortProblemsByRevision(action.payload);
      })
      .addCase(fetchProblems.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to load problems.';
      })
      .addCase(addProblem.fulfilled, (state, action) => {
        state.items = sortProblemsByRevision([action.payload, ...state.items]);
      })
      .addCase(updateProblem.fulfilled, (state, action) => {
        const index = state.items.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
          state.items = sortProblemsByRevision(state.items);
        }
      })
      .addCase(updateProblemConfidence.fulfilled, (state, action) => {
        const index = state.items.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
          state.items = sortProblemsByRevision(state.items);
        }
      })
      .addCase(markProblemRevised.fulfilled, (state, action) => {
        const index = state.items.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
          state.items = sortProblemsByRevision(state.items);
        }
      })
      .addCase(deleteProblem.fulfilled, (state, action) => {
        state.items = state.items.filter((p) => p.id !== action.payload);
      });
  },
});

export const selectAllProblems = (state) => state.problems.items;
export const selectProblemsStatus = (state) => state.problems.status;
export const selectProblemsError = (state) => state.problems.error;

export default problemsSlice.reducer;
