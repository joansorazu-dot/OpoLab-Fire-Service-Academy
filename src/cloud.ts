import { createClient } from '@supabase/supabase-js'
import { dataSchema, type AppData } from './model'
const url=import.meta.env.VITE_SUPABASE_URL as string|undefined
const key=import.meta.env.VITE_SUPABASE_ANON_KEY as string|undefined
export const cloud=url&&key?createClient(url,key):null
export async function cloudRead(userId:string) {
  if(!cloud)throw new Error('Nube sin configurar.')
  const {data,error}=await cloud.from('opolab_state').select('payload,revision').eq('user_id',userId).maybeSingle()
  if(error)throw error
  return data?{payload:dataSchema.parse(data.payload),revision:Number(data.revision)}:null
}
export async function cloudWrite(userId:string, data:AppData, revision:number|null) {
  if(!cloud)throw new Error('Nube sin configurar.')
  if(revision===null) {
    const {error}=await cloud.from('opolab_state').insert({user_id:userId,payload:data,revision:1})
    if(error)throw error
  } else {
    const {data:rows,error}=await cloud.from('opolab_state').update({payload:data,revision:revision+1,updated_at:new Date().toISOString()})
      .eq('user_id',userId).eq('revision',revision).select('revision')
    if(error)throw error
    if(!rows?.length)throw new Error('La nube cambió en otro dispositivo. Vuelve a comparar antes de guardar.')
  }
}
