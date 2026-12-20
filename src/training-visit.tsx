import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'

type TrainingVisit = {
  scope:string; id:string; order:number[]; selected:number|null; checked:boolean; started:number
}
const VisitContext=createContext<{visit:TrainingVisit|null;setVisit:Dispatch<SetStateAction<TrainingVisit|null>>}>(null!)
export function TrainingVisitProvider({children}:{children:ReactNode}) {
  const [visit,setVisit]=useState<TrainingVisit|null>(null)
  return <VisitContext.Provider value={{visit,setVisit}}>{children}</VisitContext.Provider>
}
export const useTrainingVisit=()=>useContext(VisitContext)
