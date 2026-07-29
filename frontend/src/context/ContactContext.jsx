import { createContext, useContext, useReducer, useCallback } from 'react';
import * as contactService from '../services/contactService';
import toast from 'react-hot-toast';

// ── State shape ───────────────────────────────────────────────────────────────
const initialState = {
  contacts: [],
  contact: null,
  stats: null,
  loading: false,
  error: null,
  meta: {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  },
  searchQuery: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',
  filterFavorite: false,
};

// ── Reducer ───────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case 'LOADING':
      return { ...state, loading: true, error: null };
    case 'ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'SET_CONTACTS':
      return {
        ...state,
        loading: false,
        error: null,
        contacts: action.payload.data,
        meta: action.payload.meta,
      };
    case 'SET_CONTACT':
      return { ...state, loading: false, error: null, contact: action.payload };
    case 'SET_STATS':
      return { ...state, loading: false, stats: action.payload };
    case 'ADD_CONTACT':
      return {
        ...state,
        loading: false,
        contacts: [action.payload, ...state.contacts],
        meta: { ...state.meta, total: state.meta.total + 1 },
      };
    case 'UPDATE_CONTACT':
      return {
        ...state,
        loading: false,
        contacts: state.contacts.map((c) =>
          c._id === action.payload._id ? action.payload : c
        ),
        contact: action.payload,
      };
    case 'DELETE_CONTACT':
      return {
        ...state,
        loading: false,
        contacts: state.contacts.filter((c) => c._id !== action.payload),
        meta: { ...state.meta, total: Math.max(0, state.meta.total - 1) },
      };
    case 'TOGGLE_FAVORITE':
      return {
        ...state,
        contacts: state.contacts.map((c) =>
          c._id === action.payload._id ? action.payload : c
        ),
        contact: state.contact?._id === action.payload._id ? action.payload : state.contact,
      };
    case 'SET_SEARCH':
      return { ...state, searchQuery: action.payload, meta: { ...state.meta, page: 1 } };
    case 'SET_SORT':
      return { ...state, sortBy: action.payload.sortBy, sortOrder: action.payload.sortOrder };
    case 'SET_PAGE':
      return { ...state, meta: { ...state.meta, page: action.payload } };
    case 'SET_FILTER_FAVORITE':
      return { ...state, filterFavorite: action.payload, meta: { ...state.meta, page: 1 } };
    default:
      return state;
  }
}

// ── Context ───────────────────────────────────────────────────────────────────
const ContactContext = createContext(null);

export function ContactProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // ── Fetch contacts ──────────────────────────────────────────────────────────
  const fetchContacts = useCallback(async (params = {}) => {
    dispatch({ type: 'LOADING' });
    try {
      const res = await contactService.getContacts({
        page: state.meta.page,
        limit: state.meta.limit,
        sortBy: state.sortBy,
        sortOrder: state.sortOrder,
        favorite: state.filterFavorite ? 'true' : undefined,
        ...params,
      });
      dispatch({ type: 'SET_CONTACTS', payload: res });
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err.message });
    }
  }, [state.meta.page, state.meta.limit, state.sortBy, state.sortOrder, state.filterFavorite]);

  // ── Fetch stats ─────────────────────────────────────────────────────────────
  const fetchStats = useCallback(async () => {
    try {
      const res = await contactService.getStats();
      dispatch({ type: 'SET_STATS', payload: res.data });
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  }, []);

  // ── Search contacts ─────────────────────────────────────────────────────────
  const searchContacts = useCallback(async (q, params = {}) => {
    dispatch({ type: 'LOADING' });
    try {
      const res = await contactService.searchContacts(q, params);
      dispatch({ type: 'SET_CONTACTS', payload: res });
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err.message });
    }
  }, []);

  // ── Get single contact ──────────────────────────────────────────────────────
  const fetchContact = useCallback(async (id) => {
    dispatch({ type: 'LOADING' });
    try {
      const res = await contactService.getContactById(id);
      dispatch({ type: 'SET_CONTACT', payload: res.data });
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err.message });
    }
  }, []);

  // ── Create contact ──────────────────────────────────────────────────────────
  const createContact = useCallback(async (data) => {
    dispatch({ type: 'LOADING' });
    try {
      const res = await contactService.createContact(data);
      dispatch({ type: 'ADD_CONTACT', payload: res.data });
      toast.success('Contact created successfully');
      return res.data;
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err.message });
      toast.error(err.message || 'Failed to create contact');
      throw err;
    }
  }, []);

  // ── Update contact ──────────────────────────────────────────────────────────
  const updateContact = useCallback(async (id, data) => {
    dispatch({ type: 'LOADING' });
    try {
      const res = await contactService.updateContact(id, data);
      dispatch({ type: 'UPDATE_CONTACT', payload: res.data });
      toast.success('Contact updated successfully');
      return res.data;
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err.message });
      toast.error(err.message || 'Failed to update contact');
      throw err;
    }
  }, []);

  // ── Delete contact ──────────────────────────────────────────────────────────
  const deleteContact = useCallback(async (id) => {
    try {
      await contactService.deleteContact(id);
      dispatch({ type: 'DELETE_CONTACT', payload: id });
      toast.success('Contact deleted successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to delete contact');
      throw err;
    }
  }, []);

  // ── Toggle favorite ─────────────────────────────────────────────────────────
  const toggleFavorite = useCallback(async (id) => {
    try {
      const res = await contactService.toggleFavorite(id);
      dispatch({ type: 'TOGGLE_FAVORITE', payload: res.data });
      toast.success(res.data.favorite ? 'Added to favorites' : 'Removed from favorites');
    } catch (err) {
      toast.error(err.message || 'Failed to update favorite');
    }
  }, []);

  const setPage = (page) => dispatch({ type: 'SET_PAGE', payload: page });
  const setSort = (sortBy, sortOrder) => dispatch({ type: 'SET_SORT', payload: { sortBy, sortOrder } });
  const setSearchQuery = (q) => dispatch({ type: 'SET_SEARCH', payload: q });
  const setFilterFavorite = (val) => dispatch({ type: 'SET_FILTER_FAVORITE', payload: val });

  return (
    <ContactContext.Provider
      value={{
        ...state,
        fetchContacts,
        fetchStats,
        searchContacts,
        fetchContact,
        createContact,
        updateContact,
        deleteContact,
        toggleFavorite,
        setPage,
        setSort,
        setSearchQuery,
        setFilterFavorite,
      }}
    >
      {children}
    </ContactContext.Provider>
  );
}

export function useContacts() {
  const ctx = useContext(ContactContext);
  if (!ctx) throw new Error('useContacts must be used within ContactProvider');
  return ctx;
}
