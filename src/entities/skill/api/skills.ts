import { queryOptions, useQuery } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import type { Skill } from '../model/types'

export const skillsQuery = queryOptions({
  queryKey: ['skills'],
  queryFn: async () => (await api<{ skills: Skill[] }>('/skills')).skills,
  staleTime: Infinity,
})

export function useSkills() {
  return useQuery(skillsQuery)
}
