interface StepCard{
    title:string,
    status:'active'|'disabled'|'Done'
}
const title =['Перед Интервью','Микрофон','Камера', 'Начало Интервью'] as const

type Title = typeof title[number]

const iconsForTitle={
  'Перед Интервью': {
    active: 'assets/info_active.svg',
    disabled: 'assets/info_disabled.svg',
     Done:'assets/done.svg'
  },
  'Микрофон': {
    active: 'assets/mic_active.svg',
    disabled: 'assets/mic_disabled.svg',
    Done:'assets/done.svg'
  },
  'Камера': {
    active: 'assets/camera_active.svg',
    disabled: 'assets/camera_disabled.svg',
    Done:'assets/done.svg'
  },
  'Начало Интервью': {
    active: 'assets/user_active.svg',
    disabled: 'assets/user_disabled.svg',
    Done:'assets/done.svg'
  }
} satisfies Record<Title,{ active: string; disabled: string; Done:string }>
