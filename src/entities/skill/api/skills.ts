import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import { currentLanguage, useLanguage } from '@/shared/i18n'
import type { Skill } from '../model/types'

/** The skills, named by the API in the site's language, so each language is cached apart. */
export const skillsQuery = (language = currentLanguage()) =>
  queryOptions({
    queryKey: ['skills', language],
    queryFn: async () => (await api<{ skills: Skill[] }>('/skills', { language })).skills,
    staleTime: Infinity,
  })

export function useSkills() {
  return useQuery({ ...skillsQuery(useLanguage()), placeholderData: keepPreviousData })
}
