import { create } from 'zustand'
export const useCartUi = create<{ source: string; status: 'todo' | 'ordered' | 'done'; cat: string; set: (p: Partial<{ source: string; status: 'todo' | 'ordered' | 'done'; cat: string }>) => void }>((set) => ({
  source: 'all', status: 'todo', cat: '全部', set: (p) => set(p),
}))
