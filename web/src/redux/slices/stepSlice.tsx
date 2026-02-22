import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface StepState {
  steps: Record<string, number>;
  selectedTab: Record<string, string>;
  subSteps: Record<string, number>;
  draftRemarks: Record<string, string>;
}

const initialState: StepState = {
  steps: {},
  selectedTab: {},
  subSteps: {},
  draftRemarks: {},
};

const stepSlice = createSlice({
  name: 'step',
  initialState,
  reducers: {
    setCurrentStep(
      state,
      action: PayloadAction<{ ID: string; step: number }>,
    ) {
      const { ID, step } = action.payload;
      state.steps[ID] = step;
    },
    setSelectedTab(
      state,
      action: PayloadAction<{ componentId: string; tab: string }>,
    ) {
      const { componentId, tab } = action.payload;
      state.selectedTab[componentId] = tab;
    },
    setSubStep(
      state,
      action: PayloadAction<{ ID: string; step: number }>,
    ) {
      const { ID, step } = action.payload;
      state.subSteps[ID] = step;
    },
    clearSelectedTab(state) {
      state.selectedTab = {};
    },
    saveDraftRemarks(state, action: PayloadAction<{ key: string; remarks: string }>) {
      const { key, remarks } = action.payload;
      state.draftRemarks[key] = remarks;
    },
    clearDraftRemark(state, action: PayloadAction<string>) {
      const key = action.payload;
      delete state.draftRemarks[key];
    },
    clearAllDraftRemarks(state) {
      state.draftRemarks = {};
    },
  },
});

export const { setCurrentStep, setSelectedTab, clearSelectedTab, setSubStep, saveDraftRemarks, clearDraftRemark, clearAllDraftRemarks} = stepSlice.actions;
export default stepSlice.reducer;