'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'

type Product = { id: string; name: string; qty: number; price: number }

export default function DashboardPage() {
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{ email?: string } | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) { router.replace('/login'); return }
      setUser(data.session.user)
      fetchProducts()
    })
  }, [router])

  const fetchProducts = async () => {
    setLoading(true)
    const { data } = await supabase.from('products').select('*').order('created_at', { ascending: true })
    setProducts(data || [])
    setLoading(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.replace('/login')
  }

  const confirmDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    await supabase.from('products').delete().eq('id', deleteId)
    setDeleteId(null)
    setDeleting(false)
    fetchProducts()
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      {/* Header */}
      <header style={{
        background: '#ffffff', borderBottom: '1px solid #e2e8f0',
        padding: '0 32px', height: 64,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 1px 8px rgba(0,0,0,0.06)', position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M20 7H4C2.9 7 2 7.9 2 9v10c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2z" fill="white" opacity="0.9"/>
              <path d="M16 3H8C6.9 3 6 3.9 6 5v2h12V5c0-1.1-.9-2-2-2z" fill="white"/>
            </svg>
          </div>
          <div>
            <h1 style={{ fontSize: 17, fontWeight: 700, color: '#0f172a' }}>Dashboard</h1>
            {user?.email && <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>{user.email}</p>}
          </div>
        </div>
        <button onClick={handleLogout} className="btn-danger" style={{ padding: '8px 18px' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ display: 'inline', marginRight: 6 }}>
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Logout
        </button>
      </header>

      {/* Main */}
      <main style={{ padding: '32px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }} className="animate-fadeIn">
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>Products</h2>
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>
              {products.length} product{products.length !== 1 ? 's' : ''} total
            </p>
          </div>
          <button className="btn-primary" onClick={() => router.push('/dashboard/add')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 5v14M5 12h14" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
            Add Product
          </button>
        </div>

        <div className="card animate-fadeIn" style={{ overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: 60, textAlign: 'center' }}>
              <div style={{ width: 36, height: 36, border: '3px solid #e2e8f0', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
              <p style={{ color: '#94a3b8', fontSize: 14 }}>Loading products...</p>
            </div>
          ) : products.length === 0 ? (
            <div style={{ padding: 60, textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📦</div>
              <p style={{ color: '#64748b', fontSize: 15, fontWeight: 500 }}>No products found</p>
              <p style={{ color: '#94a3b8', fontSize: 13, marginTop: 4 }}>Click "Add Product" to get started</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)', borderBottom: '2px solid #e2e8f0' }}>
                    {['#', 'Product Name', 'Qty', 'Price (PKR)', 'Actions'].map((h, i) => (
                      <th key={h} style={{
                        padding: '14px 20px', textAlign: i === 4 ? 'center' : 'left',
                        fontSize: 12, fontWeight: 700, color: '#475569',
                        textTransform: 'uppercase', letterSpacing: '0.05em',
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {products.map((p, i) => (
                    <tr key={p.id} className="table-row" style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '14px 20px', color: '#94a3b8', fontSize: 13, fontWeight: 600 }}>
                        <span style={{ background: '#f1f5f9', borderRadius: 6, padding: '2px 8px' }}>{i + 1}</span>
                      </td>
                      <td style={{ padding: '14px 20px', fontWeight: 600, color: '#1e293b', fontSize: 14 }}>{p.name}</td>
                      <td style={{ padding: '14px 20px' }}>
                        <span style={{ background: '#eff6ff', color: '#3b82f6', borderRadius: 6, padding: '3px 10px', fontSize: 13, fontWeight: 600 }}>{p.qty}</span>
                      </td>
                      <td style={{ padding: '14px 20px', fontWeight: 700, color: '#059669', fontSize: 14 }}>
                        PKR {Number(p.price).toLocaleString()}
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                          <button className="btn-view" onClick={() => router.push(`/dashboard/view/${p.id}`)}>View</button>
                          <button className="btn-edit" onClick={() => router.push(`/dashboard/edit/${p.id}`)}>Edit</button>
                          <button className="btn-danger" onClick={() => setDeleteId(p.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Delete Confirmation Dialog */}
      {deleteId && (
        <div className="overlay" onClick={() => setDeleteId(null)}>
          <div className="card animate-scaleIn" style={{ padding: '36px 32px', maxWidth: 380, width: '90%', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%',
              background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px',
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>Are you sure?</h3>
            <p style={{ fontSize: 14, color: '#64748b', marginBottom: 28 }}>
              This product will be permanently deleted. This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => setDeleteId(null)}
                style={{
                  flex: 1, padding: '11px', border: '1.5px solid #e2e8f0', borderRadius: 10,
                  background: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: 14, color: '#475569',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                onMouseLeave={e => (e.currentTarget.style.background = '#fff')}
              >
                No, Cancel
              </button>
              <button onClick={confirmDelete} disabled={deleting} className="btn-danger"
                style={{ flex: 1, padding: '11px', borderRadius: 10, fontSize: 14 }}>
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
