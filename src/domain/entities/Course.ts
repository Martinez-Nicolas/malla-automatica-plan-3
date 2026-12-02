export type Mention = 'information-technologies' | 'software-development'

export interface GlobalRequirement {
  throughSemester: number
  confirmed: boolean
  note: string
}

export interface Course {
  id: string
  code: string
  name: string
  semester: number
  credits: number
  prerequisites: string[]
  globalRequirement?: GlobalRequirement
  mention?: Mention
}
