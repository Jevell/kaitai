import { Suspense } from 'react'
import { AuthForm } from '@/components/flow/auth-form'

export default function SignUpPage() {
  return (
    <Suspense>
      <AuthForm mode="signup" />
    </Suspense>
  )
}
