import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion'
import { RouterProvider } from 'react-router/dom'
import { Toaster } from '@/components/layout/Toaster'
import { UpdatePrompt } from '@/components/layout/UpdatePrompt'
import { router } from './router'

export function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <RouterProvider router={router} />
        <Toaster />
        <UpdatePrompt />
      </MotionConfig>
    </LazyMotion>
  )
}
