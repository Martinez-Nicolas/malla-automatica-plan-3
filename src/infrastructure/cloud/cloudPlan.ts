import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { createEmptyPlan, type AcademicPlan } from '../../domain/entities/AcademicPlan'
import { parseBackup, serializeBackup } from '../../application/planBackup'
import { coursesById } from '../curriculum/courses'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const cloud = url && key ? createClient(url, key) : null

export function accountStore(userId: string, client: SupabaseClient) {
  let revision = 0
  return {
    async load(): Promise<AcademicPlan> {
      const { data, error } = await client.from('academic_plans').select('revision,backup')
        .eq('user_id', userId).maybeSingle()
      if (error) throw error
      const plan = data ? parseBackup(data.backup, coursesById) : createEmptyPlan()
      revision = data?.revision ?? 0
      return plan
    },
    async save(plan: AcademicPlan) {
      const record = { backup: serializeBackup(plan), revision: revision + 1 }
      const table = client.from('academic_plans')
      const query = revision === 0 ? table.insert({ ...record, user_id: userId }) :
        table.update(record).eq('user_id', userId).eq('revision', revision)
      const { data, error } = await query.select('revision').maybeSingle()
      if (error || !data) throw new Error('No se guardó el cambio. Revisa la conexión y el avance actualizado antes de reintentarlo.')
      revision = data.revision
    },
  }
}
