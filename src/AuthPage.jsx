import { useTranslation } from 'react-i18next'
import { Anchor, Button, Container, Paper, Stack, Text, TextInput, Title } from '@mantine/core'
import { hasLength, useForm } from '@mantine/form'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuthStore } from './stores.js'
import { routes } from './routes.js'

function getSignupRules(t) {
  const required = t('validation.required')
  const usernameLength = hasLength({ min: 3, max: 20 }, t('validation.nameLength', { min: 3, max: 20 }))
  const passwordLength = hasLength({ min: 6 }, t('validation.passwordLength', { min: 6 }))

  return {
    username: (value) => value.trim() ? usernameLength(Array.from(value.trim())) : required,
    password: (value) => value ? passwordLength(Array.from(value)) : required,
    confirmPassword: (value, values) => {
      if (!value) return required
      return value === values.password ? null : t('validation.passwordMismatch')
    },
  }
}

export default function AuthPage({ signup = false }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const setSession = useAuthStore((state) => state.setSession)
  const [error, setError] = useState('')
  const request = useRef(null)
  useEffect(() => () => request.current?.abort(), [])
  const form = useForm({
    mode: 'controlled',
    initialValues: signup ? { username: '', password: '', confirmPassword: '' } : { username: '', password: '' },
    validate: signup ? getSignupRules(t) : {},
  })

  async function handleSubmit({ username, password }) {
    if (request.current) return
    const controller = new AbortController()
    request.current = controller
    setError('')
    try {
      const response = await fetch(signup ? routes.signup() : routes.login(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: signup ? username.trim() : username, password }),
        signal: controller.signal,
      })
      if (signup && response.status === 409) {
        form.setFieldError('username', t('auth.userExists'))
        return
      }
      if (!signup && response.status === 401) {
        setError(t('auth.invalidCredentials'))
        return
      }
      if (!response.ok) throw new Error('Authentication request failed')

      const session = await response.json()
      if (!session.token) throw new Error('Missing token')
      setSession(session)
      navigate('/', { replace: true })
    } catch {
      if (!controller.signal.aborted) {
        setError(t(signup ? 'auth.signupFailed' : 'auth.loginFailed'))
      }
    } finally {
      request.current = null
    }
  }

  return (
    <Container component="main" size="xs" py="xl">
      <Paper withBorder p="xl" radius="md">
        <form noValidate onSubmit={(event) => form.onSubmit(handleSubmit)(event)}>
          <Stack>
            <Title order={1}>{t(signup ? 'auth.signup' : 'auth.login')}</Title>
            <TextInput
              label={t(signup ? 'auth.username' : 'auth.nickname')}
              name="username"
              autoComplete="username"
              required={signup}
              withAsterisk={false}
              readOnly={form.submitting}
              {...form.getInputProps('username')}
            />
            <TextInput
              type="password"
              label={t('auth.password')}
              name="password"
              autoComplete={signup ? 'new-password' : 'current-password'}
              required={signup}
              withAsterisk={false}
              readOnly={form.submitting}
              {...form.getInputProps('password')}
            />
            {signup && (
              <TextInput
                type="password"
                label={t('auth.confirmPassword')}
                name="confirmPassword"
                autoComplete="new-password"
                required
                withAsterisk={false}
                readOnly={form.submitting}
                {...form.getInputProps('confirmPassword')}
              />
            )}
            {error && <Text role="alert" c="red">{error}</Text>}
            <Button type="submit" loading={form.submitting}>
              {t(signup ? 'auth.signUp' : 'auth.signIn')}
            </Button>
            {!signup && <Anchor component={Link} to="/signup">{t('auth.signup')}</Anchor>}
          </Stack>
        </form>
      </Paper>
    </Container>
  )
}
