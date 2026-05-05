'use client'
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'

type Product = { id: string; name: string; qty: number; price: number; created_at: string }

export default function ViewProductPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('products').select('*').eq('id', id).single().then(({ data, error }) => {
      if (error || !data) { router.replace('/dashboard'); return }
      setProduct(data)
      setLoading(false)
    })
  }, [id, router])

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 36, height: 36, border: '3px solid #e2e8f0', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  if (!product) return null

  const fields = [
    { label: 'Product Name', value: product.name, icon: '📦', color: '#6366f1', bg: '#eef2ff' },
    { label: 'Quantity', value: product.qty, icon: '🔢', color: '#3b82f6', bg: '#eff6ff' },
    { label: 'Price (PKR)', value: `PKR ${Number(product.price).toLocaleString()}`, icon: '💰', color: '#059669', bg: '#f0fdf4' },
    { label: 'Date Added', value: new Date(product.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), icon: '📅', color: '#d97706', bg: '#fffbeb' },
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="card animate-fadeIn" style={{ width: '100%', maxWidth: 480, padding: '40px 36px' }}>
        <button onClick={() => router.back()} style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: 13, fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer', marginBottom: 28, padding: 0 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M12 19l-7-7 7-7" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back to Dashboard
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="12" cy="12" r="3" stroke="white" strokeWidth="2"/>
            </svg>
          </div>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: '#0f172a' }}>Product Details</h1>
            <p style={{ fontSize: 13, color: '#64748b' }}>Viewing product information</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {fields.map(f => (
            <div key={f.label} className="animate-slideIn" style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '16px 18px', borderRadius: 12,
              background: f.bg, border: `1px solid ${f.color}22`,
            }}>
              <span style={{ fontSize: 22 }}>{f.icon}</span>
              <div>
                <p style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>{f.label}</p>
                <p style={{ fontSize: 16, fontWeight: 700, color: f.color }}>{String(f.value)}</p>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 28 }}>
          <button onClick={() => router.push(`/dashboard/edit/${product.id}`)} className="btn-edit" style={{ flex: 1, padding: '12px', borderRadius: 10, fontSize: 14 }}>
            ✏️ Edit Product
          </button>
          <button onClick={() => router.push('/dashboard')} style={{
            flex: 1, padding: '12px', border: '1.5px solid #e2e8f0', borderRadius: 10,
            background: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: 14, color: '#475569', transition: 'all 0.2s',
          }}>
            Back to List
          </button>
        </div>
      </div>
    </div>
  )
}
