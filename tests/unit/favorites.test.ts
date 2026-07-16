import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useFavorites, FAVORITES_KEY } from '@/lib/favorites';

describe('useFavorites', () => {
  beforeEach(() => localStorage.clear());

  it('starts empty', () => {
    const { result } = renderHook(() => useFavorites());
    expect(result.current.favorites).toEqual([]);
  });

  it('toggles a dish on and off', () => {
    const { result } = renderHook(() => useFavorites());
    act(() => result.current.toggle('truffle-pasta'));
    expect(result.current.isFavorite('truffle-pasta')).toBe(true);
    act(() => result.current.toggle('truffle-pasta'));
    expect(result.current.isFavorite('truffle-pasta')).toBe(false);
  });

  it('persists to localStorage', () => {
    const { result } = renderHook(() => useFavorites());
    act(() => result.current.toggle('lamb-chops'));
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY)!)).toEqual(['lamb-chops']);
  });

  it('rehydrates from localStorage', () => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(['ribeye']));
    const { result } = renderHook(() => useFavorites());
    expect(result.current.isFavorite('ribeye')).toBe(true);
  });

  it('survives corrupt localStorage without throwing', () => {
    localStorage.setItem(FAVORITES_KEY, 'not json{{');
    const { result } = renderHook(() => useFavorites());
    expect(result.current.favorites).toEqual([]);
  });

  it('ignores a non-array payload', () => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify({ nope: true }));
    const { result } = renderHook(() => useFavorites());
    expect(result.current.favorites).toEqual([]);
  });
});
