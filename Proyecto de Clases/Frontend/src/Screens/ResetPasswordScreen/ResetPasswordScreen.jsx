import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import useForm from '../../Hooks/useForm'
import useRequest from '../../Hooks/useRequest'
import { resetPassword } from '../../services/authService'
import PasswordInput from '../../Components/PasswordInput/PasswordInput'
import './ResetPasswordScreen.css'

export default function ResetPasswordScreen() {
    const { reset_token } = useParams()
    const navigate = useNavigate()

    const { formState, onChangeInput } = useForm({
        password: '',
        confirmPassword: ''
    })

    const { loading, response, error, sendRequest } = useRequest()
    const [errorConfirmacion, setErrorConfirmacion] = useState(null)

    function handleChangeInput(event) {
        // Al editar cualquiera de los dos campos limpiamos el error de coincidencia
        setErrorConfirmacion(null)
        onChangeInput(event)
    }

    function handleSubmit(event) {
        event.preventDefault()

        if (formState.password !== formState.confirmPassword) {
            setErrorConfirmacion('Las contraseñas no coinciden')
            return
        }
        setErrorConfirmacion(null)

        sendRequest(
            () => {
                return resetPassword(reset_token, formState.password)
            }
        )
    }

    /* Si el cambio fue exitoso, espera 3 segundos y redirige al login */
    useEffect(
        () => {
            if (response && response.ok) {
                const timer = setTimeout(
                    () => {
                        navigate('/login', { replace: true })
                    },
                    3000
                )

                return () => clearTimeout(timer)
            }
        },
        [response, navigate]
    )

    return (
        <div className="reset-screen">
            <main className="reset-card">
                <div className="reset-brand">
                    <svg
                        className="reset-logo"
                        viewBox="0 0 127 127"
                        role="img"
                        aria-label="Slack"
                        focusable="false"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path d="M27.2 80c0 7.3-5.9 13.2-13.2 13.2C6.7 93.2.8 87.3.8 80c0-7.3 5.9-13.2 13.2-13.2h13.2V80zm6.6 0c0-7.3 5.9-13.2 13.2-13.2 7.3 0 13.2 5.9 13.2 13.2v33c0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V80z" fill="#E01E5A" />
                        <path d="M47 27c-7.3 0-13.2-5.9-13.2-13.2C33.8 6.5 39.7.6 47 .6c7.3 0 13.2 5.9 13.2 13.2V27H47zm0 6.7c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H13.9C6.6 60.1.7 54.2.7 46.9c0-7.3 5.9-13.2 13.2-13.2H47z" fill="#36C5F0" />
                        <path d="M99.9 46.9c0-7.3 5.9-13.2 13.2-13.2 7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H99.9V46.9zm-6.6 0c0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V13.8C66.9 6.5 72.8.6 80.1.6c7.3 0 13.2 5.9 13.2 13.2v33.1z" fill="#2EB67D" />
                        <path d="M80.1 99.8c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V99.8h13.2zm0-6.6c-7.3 0-13.2-5.9-13.2-13.2 0-7.3 5.9-13.2 13.2-13.2h33.1c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H80.1z" fill="#ECB22E" />
                    </svg>
                    <span className="reset-wordmark">Slack</span>
                </div>

                <h1 className="reset-title">Elige una nueva contraseña</h1>
                <p className="reset-subtitle">
                    Ingresá tu nueva contraseña para recuperar el acceso a tu cuenta.
                </p>

                <form
                    className="reset-form"
                    onSubmit={handleSubmit}
                    aria-busy={loading}
                >
                    <div className="reset-field">
                        <label className="reset-label" htmlFor="password">
                            Nueva contraseña
                        </label>
                        <PasswordInput
                            className="reset-input"
                            id="password"
                            name="password"
                            value={formState.password}
                            onChange={handleChangeInput}
                            autoComplete="new-password"
                            minLength={8}
                            placeholder="Al menos 8 caracteres"
                            required
                            disabled={loading || (response && response.ok)}
                            aria-describedby="password-hint"
                        />
                        <p className="reset-hint" id="password-hint">
                            Usá al menos 8 caracteres.
                        </p>
                    </div>

                    <div className="reset-field">
                        <label className="reset-label" htmlFor="confirmPassword">
                            Repetí la nueva contraseña
                        </label>
                        <PasswordInput
                            className="reset-input"
                            id="confirmPassword"
                            name="confirmPassword"
                            value={formState.confirmPassword}
                            onChange={handleChangeInput}
                            autoComplete="new-password"
                            minLength={8}
                            placeholder="Escribila nuevamente"
                            required
                            disabled={loading || (response && response.ok)}
                        />
                    </div>

                    {
                        response && !loading && (
                            <p
                                className="reset-alert reset-alert--success"
                                role="status"
                                aria-live="polite"
                            >
                                {response.message}
                            </p>
                        )
                    }
                    {
                        errorConfirmacion && !loading && (
                            <p
                                className="reset-alert reset-alert--error"
                                role="alert"
                            >
                                Error: {errorConfirmacion}
                            </p>
                        )
                    }
                    {
                        !errorConfirmacion && error && !loading && (
                            <p
                                className="reset-alert reset-alert--error"
                                role="alert"
                            >
                                Error: {error}
                            </p>
                        )
                    }

                    <button
                        className="reset-button"
                        type="submit"
                        disabled={loading || (response && response.ok)}
                    >
                        {loading ? 'Cargando…' : 'Cambiar contraseña'}
                    </button>
                </form>

                {
                    !errorConfirmacion && error && !loading && (
                        <p className="reset-footer">
                            ¿El enlace venció o no es válido?{' '}
                            <Link className="reset-link" to="/forgot-password">
                                Solicitar un nuevo enlace
                            </Link>
                        </p>
                    )
                }

                <p className="reset-footer">
                    ¿Recordaste tu contraseña?{' '}
                    <Link className="reset-link" to="/login">
                        Inicia sesión
                    </Link>
                </p>
            </main>
        </div>
    )
}
