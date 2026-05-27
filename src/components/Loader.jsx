import React from 'react'
import { Loader2 } from 'lucide-react'

export default function Loader({ fullPage = false }) {
  if (fullPage) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '70vh',
          gap: '12px'
        }}
      >
        <Loader2 className="animate-spin" size={48} color="var(--accent)" />
        <p
          style={{
            color: 'var(--text-secondary)',
            fontFamily: 'var(--font-title)',
            fontSize: '16px',
            fontWeight: 500
          }}
        >
          Đang tải dữ liệu...
        </p>
      </div>
    )
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
      }}
    >
      <Loader2 className="animate-spin" size={32} color="var(--accent)" />
    </div>
  )
}
