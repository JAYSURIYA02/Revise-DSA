import { configureStore } from '@reduxjs/toolkit';
import problemsReducer from '../features/problems/problemsSlice.js';

const store = configureStore({
  reducer: {
    problems: problemsReducer,
  },
});

export default store;
