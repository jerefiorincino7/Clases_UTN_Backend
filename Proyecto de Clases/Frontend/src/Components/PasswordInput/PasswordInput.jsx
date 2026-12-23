import React, { useState } from 'react'
import './PasswordInput.css'

/*
    Input de contraseña reutilizable con botón para mostrar/ocultar el texto.
    Recibe por props las mismas propiedades que un <input> (className incluido
    para conservar el estilo de cada pantalla) y maneja internamente el tipo
    (password <-> text) y el estado de visibilidad.
*/
export default function PasswordInput({ className = '', ...inputProps }) {
    const [visible, setVisible] = useState(false)

    return (
        <div className="password-input">
            <input
                {...inputProps}
                className={className}
                type={visible ? 'text' : 'password'}
            />
            <button
                type="button"
                className="password-input-toggle"
                onClick={() => setVisible((valorActual) => !valorActual)}
                aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={visible}
                title={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                disabled={inputProps.disabled}
            >
                {
                    visible ? (
                        /* Ojo tachado: contraseña visible, click para ocultar */
                        <svg
                            viewBox="0 0 24 24"
                            width="20"
                            height="20"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            focusable="false"
                        >
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                            <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                            <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                    ) : (
                        /* Ojo abierto: contraseña oculta, click para mostrar */
                        <svg
                            viewBox="0 0 24 24"
                            width="20"
                            height="20"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            focusable="false"
                        >
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                        </svg>
                    )
                }
            </button>
        </div>
    )
}
