import { forwardRef, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { Eye, EyeOff, X } from 'lucide-react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  onClear?: () => void        
  showPasswordToggle?: boolean 
  required?: boolean
  defaultFileName?: string
  thin?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, rightIcon, onClear, showPasswordToggle,
     required, type, style, className, ...props }, ref) => {

    const [showPassword, setShowPassword] = useState(false)
    const [focused, setFocused] = useState(false)

    const hasError = !!error
    const inputType = showPasswordToggle ? (showPassword ? 'text' : 'password') : type

    const borderColor = hasError
      ? 'rgba(239,68,68,0.5)'
      : focused
        ? 'var(--v)'
        : 'var(--br)'

    const boxShadow = focused
      ? hasError
        ? '0 0 0 3px rgba(239,68,68,0.12)'
        : '0 0 0 3px rgba(123,47,190,0.15)'
      : 'none'

    const paddingLeft  = leftIcon  ? '32px' : '12px'
    const paddingRight = (rightIcon || onClear || showPasswordToggle) ? '36px' : '12px'

    return (
      <div style={{ display:'flex', flexDirection:'column', gap:'5px', width:'100%' }}>
        {label && (
          <label style={{
            fontFamily: "'Syne', sans-serif",
            fontWeight: 600,
            fontSize: '12px',
            color: 'var(--mt)',
            display: 'flex',
            alignItems: 'center',
            gap: '3px',
          }}>
            {label}
            {required && <span style={{ color:'var(--pk2)' }}>*</span>}
          </label>
        )}

        <div style={{ position:'relative', display:'flex', alignItems:'center' }}>
          {leftIcon && (
            <span style={{
              position:'absolute', left:'10px', display:'flex',
              color:'var(--mt)', pointerEvents:'none', zIndex:1,
            }}>
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            type={inputType}
            style={{
              width: '100%',
              height: '36px',
              background: props.disabled ? 'var(--s3)' : 'var(--s2)',
              color: 'var(--tx)',
              border: `1px solid ${borderColor}`,
              borderRadius: '8px',
              fontSize: '13px',
              fontFamily: "'Space Grotesk', sans-serif",
              paddingLeft,
              paddingRight,
              outline: 'none',
              transition: 'border-color 0.15s, box-shadow 0.15s, background 0.15s',
              boxShadow,
              cursor: props.disabled ? 'not-allowed' : 'text',
              opacity: props.disabled ? 0.55 : 1,
              ...style,
            }}
            onFocus={e => { setFocused(true); props.onFocus?.(e) }}
            onBlur={e => { setFocused(false); props.onBlur?.(e) }}
            {...props}
          />

          <span style={{ position:'absolute', right:'10px', display:'flex', alignItems:'center', gap:'4px' }}>
            {onClear && props.value && (
              <button
                type="button"
                onClick={onClear}
                style={{ background:'none', border:'none', cursor:'pointer',
                         color:'var(--mt)', display:'flex', padding:0 }}
              >
                <X size={14} />
              </button>
            )}
            {showPasswordToggle && (
              <button
                type="button"
                onClick={() => setShowPassword(p => !p)}
                style={{ background:'none', border:'none', cursor:'pointer',
                         color:'var(--mt)', display:'flex', padding:0 }}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            )}
            {rightIcon && !onClear && !showPasswordToggle && (
              <span style={{ color:'var(--mt)', display:'flex', pointerEvents:'none' }}>
                {rightIcon}
              </span>
            )}
          </span>
        </div>

        {(error || hint) && (
          <span style={{
            fontSize: '11px',
            fontFamily: "'Space Grotesk', sans-serif",
            color: error ? '#FCA5A5' : 'var(--mt)',
            lineHeight: 1.4,
          }}>
            {error || hint}
          </span>
        )}
      </div>
    )
  }
)
Input.displayName = 'Input'

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
  autoGrow?: boolean
  required?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, autoGrow, required, style, ...props }, ref) => {
    const [focused, setFocused] = useState(false)

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (autoGrow) {
        e.target.style.height = 'auto'
        e.target.style.height = e.target.scrollHeight + 'px'
      }
      props.onChange?.(e)
    }

    return (
      <div style={{ display:'flex', flexDirection:'column', gap:'5px', width:'100%' }}>
        {label && (
          <label style={{ fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:'12px', color:'var(--mt)' }}>
            {label}{required && <span style={{ color:'var(--pk2)', marginLeft:3 }}>*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          style={{
            width:'100%', minHeight:'80px',
            background: props.disabled ? 'var(--s3)' : 'var(--s2)',
            color:'var(--tx)', border:`1px solid ${error ? 'rgba(239,68,68,0.5)' : focused ? 'var(--v)' : 'var(--br)'}`,
            borderRadius:'8px', fontSize:'13px', fontFamily:"'Space Grotesk',sans-serif",
            padding:'10px 12px', outline:'none', resize: autoGrow ? 'none' : 'vertical',
            boxShadow: focused ? `0 0 0 3px ${error ? 'rgba(239,68,68,0.12)' : 'rgba(123,47,190,0.15)'}` : 'none',
            transition:'border-color 0.15s, box-shadow 0.15s',
            ...style,
          }}
          onFocus={e => { setFocused(true); props.onFocus?.(e) }}
          onBlur={e => { setFocused(false); props.onBlur?.(e) }}
          onChange={handleInput}
          {...props}
        />
        {(error || hint) && (
          <span style={{ fontSize:'11px', color: error ? '#FCA5A5' : 'var(--mt)' }}>{error || hint}</span>
        )}
      </div>
    )
  }
)
Textarea.displayName = 'Textarea'
