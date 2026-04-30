import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  hcpName: '',
  interactionType: 'Meeting',
  topics: '',
  sentiment: 'Neutral',
  summary: '',
  attendees: '',
  materials: '',
  followUps: '',
  loading: false,
  chatHistory: [{ role: 'ai', text: 'Hello! I am your AI Assistant. Describe your meeting to log it.' }]
};

const interactionSlice = createSlice({
  name: 'interaction',
  initialState,
  reducers: {
    updateFormField: (state, action) => {
      const { field, value } = action.payload;
      state[field] = value;
    },
    autoFillForm: (state, action) => {
      const data = action.payload;
      if (data) {
        state.hcpName = data.hcp_name || '';
        state.interactionType = data.interaction_type || 'Meeting';
        state.topics = data.topics_discussed || '';
        state.sentiment = data.hcp_sentiment || 'Neutral';
        state.summary = data.summary || '';
        state.attendees = data.attendees || '';
        state.materials = data.materials_shared || '';
        state.followUps = data.follow_up_actions || '';
      }
    },
    addChatMessage: (state, action) => {
      state.chatHistory.push(action.payload);
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    resetForm: (state) => {
      return { ...initialState, chatHistory: state.chatHistory };
    }
  }
});

export const { updateFormField, autoFillForm, addChatMessage, setLoading, resetForm } = interactionSlice.actions;
export default interactionSlice.reducer;  